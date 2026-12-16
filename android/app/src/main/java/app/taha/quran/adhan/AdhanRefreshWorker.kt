package app.taha.quran.adhan

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.ExistingWorkPolicy
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import java.util.concurrent.TimeUnit
import kotlinx.coroutines.withTimeoutOrNull

/**
 * Re-plans the adhan in the background with the JS task (research R6): daily, and once after a
 * restart, a time change, an update or an exact-alarm permission change.
 */
class AdhanRefreshWorker(context: Context, params: WorkerParameters) :
  CoroutineWorker(context, params) {

  override suspend fun doWork(): Result {
    val done = withTimeoutOrNull(WAIT_MS) { HeadlessReplan.run(applicationContext) } ?: false
    return when {
      done -> Result.success()
      runAttemptCount < MAX_RETRIES -> Result.retry()
      else -> Result.failure()
    }
  }

  companion object {
    private const val WAIT_MS = 30_000L
    private const val MAX_RETRIES = 3
    private const val DAILY = "taha-adhan-daily"
    private const val ONCE = "taha-adhan-once"

    /** The daily re-plan; an existing one is kept. */
    fun ensureDaily(context: Context) {
      val request = PeriodicWorkRequestBuilder<AdhanRefreshWorker>(24, TimeUnit.HOURS).build()
      WorkManager.getInstance(context)
        .enqueueUniquePeriodicWork(DAILY, ExistingPeriodicWorkPolicy.KEEP, request)
    }

    /** One re-plan after `delaySeconds`; replaces a pending one. */
    fun enqueueOnce(context: Context, delaySeconds: Long = 0) {
      val request =
        OneTimeWorkRequestBuilder<AdhanRefreshWorker>()
          .setInitialDelay(delaySeconds, TimeUnit.SECONDS)
          .build()
      WorkManager.getInstance(context)
        .enqueueUniqueWork(ONCE, ExistingWorkPolicy.REPLACE, request)
    }
  }
}
