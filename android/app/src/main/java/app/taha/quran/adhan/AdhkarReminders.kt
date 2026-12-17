package app.taha.quran.adhan

import android.content.Context

/** An adhkar reminder more than this late is dropped (feature 7, research R2). */
const val ADHKAR_LATE_LIMIT_MS = 30 * 60 * 1000L

/** Pure, for JUnit: show an adhkar reminder that fires at `now` for `at`? */
fun shouldShowAdhkar(at: Long, now: Long): Boolean = now - at <= ADHKAR_LATE_LIMIT_MS

/**
 * Adhkar reminders (feature 7, contracts/native-adhan.md): shown on their own channel, never
 * through the adhan's decision or service. The last short reminder shown is kept so JS goes on
 * from the next dhikr when it plans again (research R3).
 */
object AdhkarReminders {
  private const val PREFS = "taha_adhan"
  private const val KEY_LAST_ID = "adhkarLastId"
  private const val KEY_LAST_AT = "adhkarLastAt"

  private fun prefs(context: Context) =
    context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

  fun fire(context: Context, entry: PlanEntry, now: Long = System.currentTimeMillis()) {
    if (!shouldShowAdhkar(entry.at, now)) return
    entry.reminderId?.let { recordShown(context, it, entry.at) }
    AdhanNotifications.showAdhkar(context, entry)
  }

  fun recordShown(context: Context, id: Int, at: Long) {
    prefs(context).edit().putInt(KEY_LAST_ID, id).putLong(KEY_LAST_AT, at).apply()
  }

  /** The id (1–31) of the last short reminder shown, or 0 when none. */
  fun lastShownId(context: Context): Int = prefs(context).getInt(KEY_LAST_ID, 0)
}
