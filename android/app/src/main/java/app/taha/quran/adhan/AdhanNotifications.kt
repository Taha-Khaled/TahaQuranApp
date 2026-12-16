package app.taha.quran.adhan

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import app.taha.quran.R

/**
 * Notification channels and the simple notifications (research R3). Adhkar and hadith channels
 * come with their features.
 */
object AdhanNotifications {
  /** «الأذان»: no channel sound; the sound comes from the service or the tone. */
  const val CHANNEL_ADHAN = "adhan"
  /** «التنبيه قبل الأذان»: the phone's default sound. */
  const val CHANNEL_PRE_ADHAN = "pre_adhan"

  /** The playing adhan's foreground notification. */
  const val ID_PLAYING = 1001

  fun ensureChannels(context: Context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val manager = context.getSystemService(NotificationManager::class.java) ?: return
    val adhan =
      NotificationChannel(CHANNEL_ADHAN, "الأذان", NotificationManager.IMPORTANCE_HIGH).apply {
        setSound(null, null)
        enableVibration(false)
      }
    val preAdhan =
      NotificationChannel(
        CHANNEL_PRE_ADHAN,
        "التنبيه قبل الأذان",
        NotificationManager.IMPORTANCE_DEFAULT,
      )
    manager.createNotificationChannels(listOf(adhan, preAdhan))
  }

  fun idFor(entry: PlanEntry): Int = entry.id.hashCode()

  /** Silent or tone adhan (FR-011, FR-020), and the reminder (FR-023); tap opens «المواقيت». */
  fun showSimple(context: Context, entry: PlanEntry) {
    ensureChannels(context)
    val reminder = !entry.isAdhan
    val notification =
      NotificationCompat.Builder(
          context,
          if (reminder) CHANNEL_PRE_ADHAN else CHANNEL_ADHAN,
        )
        .setSmallIcon(R.drawable.ic_stat_taha)
        .setContentTitle(entry.title)
        .setContentText(entry.body)
        .setCategory(
          if (reminder) NotificationCompat.CATEGORY_REMINDER else NotificationCompat.CATEGORY_ALARM,
        )
        .setPriority(
          if (reminder) NotificationCompat.PRIORITY_DEFAULT else NotificationCompat.PRIORITY_HIGH,
        )
        .setWhen(entry.at)
        .setShowWhen(true)
        .setAutoCancel(true)
        .setContentIntent(OpenRequests.prayerIntent(context, idFor(entry)))
        .build()
    try {
      NotificationManagerCompat.from(context).notify(idFor(entry), notification)
    } catch (e: SecurityException) {
      // Notifications are off; the S31 banner tells the user.
    }
  }
}
