package app.taha.quran.adhan

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build

/**
 * Registers the plan's alarms (research R2): the adhan as an alarm clock (exact even in deep
 * sleep), reminders as exact alarms, both inexact when exact alarms are not allowed.
 */
object AdhanScheduler {
  const val ACTION_FIRE = "app.taha.quran.adhan.FIRE"
  const val EXTRA_ID = "id"

  fun canExact(context: Context): Boolean {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return true
    val alarms = context.getSystemService(AlarmManager::class.java) ?: return false
    return alarms.canScheduleExactAlarms()
  }

  /** Cancels the stored plan's alarms, stores the new plan and registers it. */
  fun apply(context: Context, entries: List<PlanEntry>) {
    PlanStore.load(context).forEach { cancel(context, it.id) }
    val exact = canExact(context)
    PlanStore.save(context, entries, exact)
    register(context, entries, exact)
  }

  /** Registers the stored plan again (restart, time change, update, permission change). */
  fun reregister(context: Context) {
    val entries = PlanStore.load(context)
    val exact = canExact(context)
    PlanStore.save(context, entries, exact)
    register(context, entries, exact)
  }

  private fun register(context: Context, entries: List<PlanEntry>, exact: Boolean) {
    val alarms = context.getSystemService(AlarmManager::class.java) ?: return
    val now = System.currentTimeMillis()
    for (entry in entries) {
      if (entry.at <= now) continue
      val fire = firePendingIntent(context, entry.id)
      try {
        when {
          exact && entry.isAdhan ->
            alarms.setAlarmClock(AlarmManager.AlarmClockInfo(entry.at, showIntent(context)), fire)
          exact -> alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, entry.at, fire)
          else -> alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, entry.at, fire)
        }
      } catch (e: SecurityException) {
        // Exact alarms were taken away between the check and the call.
        alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, entry.at, fire)
      }
    }
  }

  fun cancel(context: Context, id: String) {
    val alarms = context.getSystemService(AlarmManager::class.java) ?: return
    alarms.cancel(firePendingIntent(context, id))
  }

  private fun firePendingIntent(context: Context, id: String): PendingIntent {
    val intent =
      Intent(context, AdhanAlarmReceiver::class.java)
        .setAction(ACTION_FIRE)
        // The data makes each entry's intent distinct, whatever its request code.
        .setData(Uri.parse("taha-adhan://entry/$id"))
        .putExtra(EXTRA_ID, id)
    return PendingIntent.getBroadcast(
      context,
      id.hashCode(),
      intent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
  }

  /** What the system's "next alarm" opens: «المواقيت». */
  fun showIntent(context: Context): PendingIntent = OpenRequests.prayerIntent(context, 1)
}
