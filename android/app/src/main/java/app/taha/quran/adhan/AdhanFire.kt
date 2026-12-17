package app.taha.quran.adhan

import android.app.NotificationManager
import android.content.Context
import android.media.AudioManager
import android.media.RingtoneManager

/** The fire path shared by the alarm and «جرّب الأذان دلوقتي» (research R3, R12). */
object AdhanFire {
  fun phoneState(context: Context): PhoneState {
    val audio = context.getSystemService(AudioManager::class.java)
    val notifications = context.getSystemService(NotificationManager::class.java)
    val filter = notifications?.currentInterruptionFilter ?: NotificationManager.INTERRUPTION_FILTER_ALL
    val mode = audio?.mode ?: AudioManager.MODE_NORMAL
    return PhoneState(
      ringerNormal = (audio?.ringerMode ?: AudioManager.RINGER_MODE_NORMAL) ==
        AudioManager.RINGER_MODE_NORMAL,
      dndAll = filter == NotificationManager.INTERRUPTION_FILTER_ALL ||
        filter == NotificationManager.INTERRUPTION_FILTER_UNKNOWN,
      inCall = mode == AudioManager.MODE_IN_CALL || mode == AudioManager.MODE_IN_COMMUNICATION,
    )
  }

  fun fire(context: Context, entry: PlanEntry, now: Long = System.currentTimeMillis()) {
    if (entry.isAdhkar) {
      // Feature 7: its own path; never the adhan's decision or service.
      AdhkarReminders.fire(context, entry, now)
      return
    }
    if (!entry.isAdhan) {
      // Reminder (FR-023, FR-024a): a normal notification, unless very late.
      if (now - entry.at <= LATE_LIMIT_MS) AdhanNotifications.showSimple(context, entry)
      return
    }
    when (decideAdhan(entry.at, entry.sound, entry.respectSilent, now, phoneState(context))) {
      AdhanAction.DROP -> Unit
      AdhanAction.SILENT -> AdhanNotifications.showSimple(context, entry)
      AdhanAction.TONE -> {
        AdhanNotifications.showSimple(context, entry)
        playTone(context)
      }
      AdhanAction.ADHAN ->
        if (!AdhanService.play(context, entry)) AdhanNotifications.showSimple(context, entry)
    }
  }

  /** «تنبيه بسيط»: the phone's notification sound, once (FR-020). */
  fun playTone(context: Context) {
    try {
      val uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION) ?: return
      RingtoneManager.getRingtone(context.applicationContext, uri)?.play()
    } catch (e: Exception) {
      // No tone available; the notification is already shown.
    }
  }
}
