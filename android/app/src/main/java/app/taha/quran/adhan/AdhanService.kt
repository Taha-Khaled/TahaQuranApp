package app.taha.quran.adhan

import android.app.Notification
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaPlayer
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import app.taha.quran.R
import org.json.JSONObject

/**
 * Plays the adhan (research R4): a `mediaPlayback` foreground service with the alarm stream,
 * transient audio focus, gradual volume and the «إيقاف الأذان» notification. One at a time: a
 * new adhan replaces the playing one (FR-016).
 */
class AdhanService : Service() {
  private val handler = Handler(Looper.getMainLooper())
  private var player: MediaPlayer? = null
  private var focusRequest: AudioFocusRequest? = null
  private var wakeLock: PowerManager.WakeLock? = null

  private val focusListener =
    AudioManager.OnAudioFocusChangeListener { change ->
      // A call or another alarm took the sound: the adhan stops (research R4).
      if (change == AudioManager.AUDIOFOCUS_LOSS || change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) {
        end()
      }
    }

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    when (intent?.action) {
      ACTION_PLAY -> {
        val entry =
          try {
            PlanEntry.from(JSONObject(intent.getStringExtra(EXTRA_ENTRY) ?: ""))
          } catch (e: Exception) {
            null
          }
        if (entry == null) {
          if (current == null) stopSelf()
        } else {
          start(entry)
        }
      }
      ACTION_STOP -> end()
      ACTION_MUTE -> mute()
      else -> if (current == null) stopSelf()
    }
    return START_NOT_STICKY
  }

  private fun start(entry: PlanEntry) {
    releasePlayer()
    handler.removeCallbacksAndMessages(null)
    val playing = Playing(entry, System.currentTimeMillis(), false)
    current = playing
    try {
      ServiceCompat.startForeground(
        this,
        AdhanNotifications.ID_PLAYING,
        notification(entry),
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
          ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
        } else {
          0
        },
      )
    } catch (e: Exception) {
      current = null
      AdhanNotifications.showSimple(this, entry)
      stopSelf()
      return
    }
    acquireWakeLock(playing.durationMs)
    requestFocus()
    if (!startPlayer(entry)) {
      end()
      return
    }
    if (isAppInFront()) openScreen()
  }

  private fun startPlayer(entry: PlanEntry): Boolean =
    try {
      val file = assetFor(entry.voice)
      val media = MediaPlayer()
      assets.openFd(file).use { media.setDataSource(it.fileDescriptor, it.startOffset, it.length) }
      media.setAudioAttributes(
        AudioAttributes.Builder()
          .setUsage(AudioAttributes.USAGE_ALARM)
          .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
          .build(),
      )
      media.setOnCompletionListener { end() }
      media.setOnErrorListener { _, _, _ ->
        end()
        true
      }
      media.prepare()
      val start = if (entry.gradual) GRADUAL_FROM else 1f
      media.setVolume(start, start)
      media.start()
      player = media
      if (entry.gradual) rampVolume(media)
      true
    } catch (e: Exception) {
      false
    }

  /** Gradual volume (FR-014): 0.15 → 1.0 over 12 seconds. */
  private fun rampVolume(media: MediaPlayer) {
    val steps = (GRADUAL_MS / GRADUAL_STEP_MS).toInt()
    for (i in 1..steps) {
      handler.postDelayed(
        {
          if (player === media) {
            val v = GRADUAL_FROM + (1f - GRADUAL_FROM) * i / steps
            try {
              media.setVolume(v, v)
            } catch (e: IllegalStateException) {
              // Released meanwhile.
            }
          }
        },
        i * GRADUAL_STEP_MS,
      )
    }
  }

  /** «كتم الصوت» (FR-012): sound off; the screen stays until the recording would have ended. */
  private fun mute() {
    val playing = current ?: return
    if (playing.muted) return
    current = playing.copy(muted = true)
    handler.removeCallbacksAndMessages(null)
    releasePlayer()
    abandonFocus()
    val left = playing.startedAt + playing.durationMs - System.currentTimeMillis()
    handler.postDelayed({ end() }, left.coerceAtLeast(0))
  }

  /** End, stop or focus loss: everything goes and the screen closes (FR-012). */
  private fun end() {
    val playing = current
    current = null
    handler.removeCallbacksAndMessages(null)
    releasePlayer()
    abandonFocus()
    wakeLock?.let { if (it.isHeld) it.release() }
    wakeLock = null
    ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE)
    stopSelf()
    if (playing != null) {
      endedListener?.invoke(playing.entry.id)
      AdhanActivity.finishCurrent()
    }
  }

  override fun onDestroy() {
    if (current != null) end()
    super.onDestroy()
  }

  private fun releasePlayer() {
    player?.let {
      try {
        it.stop()
      } catch (e: IllegalStateException) {
        // Not started.
      }
      it.release()
    }
    player = null
  }

  private fun requestFocus() {
    val audio = getSystemService(AudioManager::class.java) ?: return
    val request =
      AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
        .setAudioAttributes(
          AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
            .build(),
        )
        .setOnAudioFocusChangeListener(focusListener, handler)
        .build()
    audio.requestAudioFocus(request)
    focusRequest = request
  }

  private fun abandonFocus() {
    val request = focusRequest ?: return
    getSystemService(AudioManager::class.java)?.abandonAudioFocusRequest(request)
    focusRequest = null
  }

  private fun acquireWakeLock(durationMs: Long) {
    val power = getSystemService(PowerManager::class.java) ?: return
    wakeLock?.let { if (it.isHeld) it.release() }
    wakeLock =
      power.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "taha:adhan").apply {
        setReferenceCounted(false)
        acquire(durationMs + 60_000L)
      }
  }

  private fun isAppInFront(): Boolean = AdhanActivity.appVisible

  private fun openScreen() {
    try {
      startActivity(AdhanActivity.intent(this))
    } catch (e: Exception) {
      // The notification still offers the screen.
    }
  }

  private fun notification(entry: PlanEntry): Notification {
    AdhanNotifications.ensureChannels(this)
    val stop =
      PendingIntent.getService(
        this,
        1,
        Intent(this, AdhanService::class.java).setAction(ACTION_STOP),
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
      )
    val screen =
      PendingIntent.getActivity(
        this,
        2,
        AdhanActivity.intent(this),
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
      )
    val builder =
      NotificationCompat.Builder(this, AdhanNotifications.CHANNEL_ADHAN)
        .setSmallIcon(R.drawable.ic_stat_taha)
        .setContentTitle(entry.title)
        .setContentText(entry.body)
        .setCategory(NotificationCompat.CATEGORY_ALARM)
        .setPriority(NotificationCompat.PRIORITY_MAX)
        .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
        .setOngoing(true)
        .setShowWhen(false)
        .setContentIntent(screen)
        .setDeleteIntent(stop)
        .addAction(0, STOP_LABEL, stop)
        .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
    if (SetupSteps.fullScreen(this)) builder.setFullScreenIntent(screen, true)
    return builder.build()
  }

  /** The playing adhan, for `getCurrentAdhan` (contracts/native-adhan.md). */
  data class Playing(val entry: PlanEntry, val startedAt: Long, val muted: Boolean) {
    val durationMs: Long
      get() = entry.screen?.optLong("durationMs", 0L)?.takeIf { it > 0 } ?: DEFAULT_DURATION_MS

    fun toJson(): String =
      JSONObject()
        .put("entry", entry.json)
        .put("startedAt", startedAt)
        .put("muted", muted)
        .toString()
  }

  companion object {
    const val ACTION_PLAY = "app.taha.quran.adhan.PLAY"
    const val ACTION_STOP = "app.taha.quran.adhan.STOP"
    const val ACTION_MUTE = "app.taha.quran.adhan.MUTE"
    private const val EXTRA_ENTRY = "entry"
    private const val STOP_LABEL = "إيقاف الأذان"
    private const val GRADUAL_FROM = 0.15f
    private const val GRADUAL_MS = 12_000L
    private const val GRADUAL_STEP_MS = 500L
    private const val DEFAULT_DURATION_MS = 5 * 60 * 1000L

    @Volatile var current: Playing? = null
      private set

    /** Set by the module: tells JS that the adhan ended (`onAdhanEnded`). */
    @Volatile var endedListener: ((String) -> Unit)? = null

    fun assetFor(voice: String): String =
      when (voice) {
        "adhan2" -> "adhan_2.m4a"
        "adhan3" -> "adhan_3.m4a"
        "fajr" -> "adhan_fajr.m4a"
        else -> "adhan_1.m4a"
      }

    /** Starts the adhan. False when Android refused the start (then a notification is shown). */
    fun play(context: Context, entry: PlanEntry): Boolean =
      try {
        ContextCompat.startForegroundService(
          context,
          Intent(context, AdhanService::class.java)
            .setAction(ACTION_PLAY)
            .putExtra(EXTRA_ENTRY, entry.json.toString()),
        )
        true
      } catch (e: Exception) {
        false
      }

    fun stop(context: Context) = send(context, ACTION_STOP)

    fun mute(context: Context) = send(context, ACTION_MUTE)

    private fun send(context: Context, action: String) {
      if (current == null) return
      try {
        context.startService(Intent(context, AdhanService::class.java).setAction(action))
      } catch (e: Exception) {
        // The service is gone already.
      }
    }
  }
}
