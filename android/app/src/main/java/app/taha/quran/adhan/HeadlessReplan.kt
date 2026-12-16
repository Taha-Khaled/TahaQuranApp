package app.taha.quran.adhan

import android.content.Context
import android.os.Handler
import android.os.Looper
import com.facebook.react.ReactApplication
import com.facebook.react.ReactInstanceEventListener
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactContext
import com.facebook.react.jstasks.HeadlessJsTaskConfig
import com.facebook.react.jstasks.HeadlessJsTaskContext
import com.facebook.react.jstasks.HeadlessJsTaskEventListener
import kotlin.coroutines.resume
import kotlinx.coroutines.suspendCancellableCoroutine

/**
 * Runs the JS task `TahaAdhanReplan` without a service (research R6): a service cannot be started
 * from the background on Android 8+, but a WorkManager worker keeps the process alive while it
 * waits. Starts the React host when the app is closed, the same way HeadlessJsTaskService does.
 */
object HeadlessReplan {
  const val TASK = "TahaAdhanReplan"
  private const val TASK_TIMEOUT_MS = 25_000L

  /** True when the JS task finished; false if it could not start. Never throws. */
  suspend fun run(context: Context): Boolean = suspendCancellableCoroutine { cont ->
    val main = Handler(Looper.getMainLooper())
    main.post {
      try {
        val host = (context.applicationContext as ReactApplication).reactHost
        if (host == null) {
          if (cont.isActive) cont.resume(false)
          return@post
        }
        val current = host.currentReactContext
        if (current != null) {
          startTask(current, cont)
        } else {
          host.addReactInstanceEventListener(
            object : ReactInstanceEventListener {
              override fun onReactContextInitialized(context: ReactContext) {
                host.removeReactInstanceEventListener(this)
                startTask(context, cont)
              }
            },
          )
          host.start()
        }
      } catch (e: Exception) {
        if (cont.isActive) cont.resume(false)
      }
    }
  }

  private fun startTask(
    reactContext: ReactContext,
    cont: kotlinx.coroutines.CancellableContinuation<Boolean>,
  ) {
    // HeadlessJsTaskContext must be used on the main thread.
    Handler(Looper.getMainLooper()).post {
      try {
        val tasks = HeadlessJsTaskContext.getInstance(reactContext)
        var taskId = -1
        val listener =
          object : HeadlessJsTaskEventListener {
            override fun onHeadlessJsTaskStart(taskId: Int) = Unit

            override fun onHeadlessJsTaskFinish(finishedId: Int) {
              if (finishedId != taskId) return
              tasks.removeTaskEventListener(this)
              if (cont.isActive) cont.resume(true)
            }
          }
        tasks.addTaskEventListener(listener)
        cont.invokeOnCancellation {
          Handler(Looper.getMainLooper()).post { tasks.removeTaskEventListener(listener) }
        }
        taskId =
          tasks.startTask(
            HeadlessJsTaskConfig(TASK, Arguments.createMap(), TASK_TIMEOUT_MS, true),
          )
      } catch (e: Exception) {
        if (cont.isActive) cont.resume(false)
      }
    }
  }
}
