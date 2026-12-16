package app.taha.quran.adhan

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** An alarm of the plan fired (research R3). Filled by US1 (adhan) and US5 (reminder). */
class AdhanAlarmReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action != AdhanScheduler.ACTION_FIRE) return
    val id = intent.getStringExtra(AdhanScheduler.EXTRA_ID) ?: return
    PlanStore.find(context, id) ?: return
  }
}
