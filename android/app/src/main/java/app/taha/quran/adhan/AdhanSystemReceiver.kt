package app.taha.quran.adhan

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/**
 * The phone restarted, its clock or time zone changed, the app was updated, or the exact-alarm
 * permission changed (research R6): put the stored plan back at once, then re-plan with JS.
 */
class AdhanSystemReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action !in ACTIONS) return
    AdhanScheduler.reregister(context)
    AdhanRefreshWorker.enqueueOnce(context)
  }

  companion object {
    private val ACTIONS =
      setOf(
        Intent.ACTION_BOOT_COMPLETED,
        Intent.ACTION_TIME_CHANGED,
        Intent.ACTION_TIMEZONE_CHANGED,
        Intent.ACTION_MY_PACKAGE_REPLACED,
        "android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED",
      )
  }
}
