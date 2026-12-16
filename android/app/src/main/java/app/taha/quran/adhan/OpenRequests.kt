package app.taha.quran.adhan

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import app.taha.quran.MainActivity

/**
 * «Open the app on a screen» requests from notifications (contracts/navigation.md). MainActivity
 * hands over its intent; JS takes the request on start or gets it as an event.
 */
object OpenRequests {
  const val EXTRA_OPEN = "app.taha.quran.OPEN"
  const val PRAYER = "prayer"

  @Volatile private var pending: String? = null
  @Volatile var listener: ((String) -> Unit)? = null

  fun handle(intent: Intent?) {
    val target = intent?.getStringExtra(EXTRA_OPEN) ?: return
    intent.removeExtra(EXTRA_OPEN)
    val current = listener
    if (current != null) current(target) else pending = target
  }

  fun take(): String? {
    val target = pending
    pending = null
    return target
  }

  fun prayerIntent(context: Context, requestCode: Int): PendingIntent =
    PendingIntent.getActivity(
      context,
      requestCode,
      Intent(context, MainActivity::class.java)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        .putExtra(EXTRA_OPEN, PRAYER),
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
}
