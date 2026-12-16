package app.taha.quran.adhan

import app.taha.quran.specs.NativeTahaAdhanSpec
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.WritableMap

/**
 * The adhan's native side (contracts/native-adhan.md). Methods not built yet are safe no-ops;
 * each phase of tasks.md fills them.
 */
class TahaAdhanModule(reactContext: ReactApplicationContext) :
  NativeTahaAdhanSpec(reactContext) {

  override fun setPlan(planJson: String) = Unit

  override fun ensureDailyRefresh() {
    AdhanRefreshWorker.ensureDaily(reactApplicationContext)
  }

  override fun getPlanInfo(): WritableMap =
    Arguments.createMap().apply {
      putInt("count", 0)
      putBoolean("exact", true)
      putDouble("nextAt", 0.0)
    }

  override fun getSetupState(): WritableMap =
    Arguments.createMap().apply {
      putBoolean("notifications", true)
      putBoolean("exactAlarms", true)
      putBoolean("fullScreen", true)
      putBoolean("battery", true)
      putBoolean("autostartAvailable", false)
    }

  override fun openSetupStep(step: String) = Unit

  override fun playPreview(voice: String) = Unit

  override fun stopPreview() = Unit

  override fun testAdhan(entryJson: String) = Unit

  override fun getCurrentAdhan(): String? = null

  override fun stopAdhan() = Unit

  override fun muteAdhan() = Unit

  override fun takeOpenRequest(): String? = null

  override fun scheduleReplanSoon(delaySeconds: Double) {
    AdhanRefreshWorker.enqueueOnce(reactApplicationContext, delaySeconds.toLong())
  }

  companion object {
    const val NAME = "TahaAdhan"
  }
}
