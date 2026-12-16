package app.taha.quran.adhan

import android.app.Activity
import android.app.Application
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.view.WindowManager
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultReactActivityDelegate
import java.lang.ref.WeakReference

/**
 * The adhan screen S15 over the lock screen (research R5): renders the JS component `TahaAdhan`
 * on the app's single React host, in its own task.
 */
class AdhanActivity : ReactActivity() {
  override fun getMainComponentName(): String = "TahaAdhan"

  override fun createReactActivityDelegate(): ReactActivityDelegate =
    DefaultReactActivityDelegate(this, mainComponentName)

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
      setShowWhenLocked(true)
      setTurnScreenOn(true)
    } else {
      @Suppress("DEPRECATION")
      window.addFlags(
        WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
          WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON,
      )
    }
    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    instance = WeakReference(this)
    // Nothing playing (opened late from an old notification): nothing to show.
    if (AdhanService.current == null) finishAndRemoveTask()
  }

  override fun onDestroy() {
    if (instance?.get() === this) instance = null
    super.onDestroy()
  }

  companion object {
    @Volatile private var instance: WeakReference<AdhanActivity>? = null
    @Volatile private var started = 0

    /** True while any of the app's screens is visible (for opening S15 directly, R5). */
    val appVisible: Boolean
      get() = started > 0

    fun intent(context: Context): Intent =
      Intent(context, AdhanActivity::class.java)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_NO_USER_ACTION)

    fun finishCurrent() {
      val activity = instance?.get() ?: return
      activity.runOnUiThread { activity.finishAndRemoveTask() }
    }

    /** Counts visible activities; registered once from MainApplication. */
    fun track(application: Application) {
      application.registerActivityLifecycleCallbacks(
        object : Application.ActivityLifecycleCallbacks {
          override fun onActivityStarted(activity: Activity) {
            started++
          }

          override fun onActivityStopped(activity: Activity) {
            started = (started - 1).coerceAtLeast(0)
          }

          override fun onActivityCreated(activity: Activity, savedInstanceState: Bundle?) = Unit

          override fun onActivityResumed(activity: Activity) = Unit

          override fun onActivityPaused(activity: Activity) = Unit

          override fun onActivitySaveInstanceState(activity: Activity, outState: Bundle) = Unit

          override fun onActivityDestroyed(activity: Activity) = Unit
        },
      )
    }
  }
}
