package app.taha.quran.adhan

import android.content.Context
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.Ringtone
import android.media.RingtoneManager
import android.os.Handler
import android.os.Looper

/**
 * «اسمع» on S22 and the play buttons on S24 (research R4): one short-lived player on the media
 * stream, one voice at a time. `tone` plays the phone's notification sound.
 */
object AdhanPreview {
  private val handler = Handler(Looper.getMainLooper())
  private var player: MediaPlayer? = null
  private var ringtone: Ringtone? = null
  private var voice: String? = null

  /** Told when a preview ends by itself or is replaced/stopped (`onPreviewEnded`). */
  @Volatile var endedListener: ((String) -> Unit)? = null

  fun play(context: Context, id: String) {
    handler.post {
      stopNow()
      voice = id
      if (id == "tone") playTone(context, id) else playVoice(context, id)
    }
  }

  fun stop() {
    handler.post { stopNow() }
  }

  private fun playVoice(context: Context, id: String) {
    try {
      val media = MediaPlayer()
      context.assets.openFd(AdhanService.assetFor(id)).use {
        media.setDataSource(it.fileDescriptor, it.startOffset, it.length)
      }
      media.setAudioAttributes(
        AudioAttributes.Builder()
          .setUsage(AudioAttributes.USAGE_MEDIA)
          .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
          .build(),
      )
      media.setOnCompletionListener { handler.post { if (player === media) stopNow() } }
      media.prepare()
      media.start()
      player = media
    } catch (e: Exception) {
      stopNow()
    }
  }

  private fun playTone(context: Context, id: String) {
    try {
      val uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
      val tone = RingtoneManager.getRingtone(context.applicationContext, uri)
      if (tone == null) {
        stopNow()
        return
      }
      tone.play()
      ringtone = tone
      // A notification sound is short; the icon goes back after a few seconds.
      handler.postDelayed({ if (ringtone === tone && voice == id) stopNow() }, TONE_MS)
    } catch (e: Exception) {
      stopNow()
    }
  }

  private fun stopNow() {
    player?.let {
      try {
        it.stop()
      } catch (e: IllegalStateException) {
        // Not started.
      }
      it.release()
    }
    player = null
    ringtone?.stop()
    ringtone = null
    val ended = voice
    voice = null
    if (ended != null) endedListener?.invoke(ended)
  }

  private const val TONE_MS = 3_000L
}
