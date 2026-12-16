package app.taha.quran.adhan

import app.taha.quran.specs.NativeTahaAdhanSpec
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.WritableMap
import org.json.JSONArray

/**
 * The adhan's native side (contracts/native-adhan.md). Nothing here throws to JS. Methods for
 * later user stories are safe no-ops until their phase of tasks.md.
 */
class TahaAdhanModule(reactContext: ReactApplicationContext) :
  NativeTahaAdhanSpec(reactContext) {

  init {
    AdhanNotifications.ensureChannels(reactContext)
    OpenRequests.listener = { target ->
      emitOnOpenRequest(Arguments.createMap().apply { putString("target", target) })
    }
  }

  override fun invalidate() {
    OpenRequests.listener = null
    super.invalidate()
  }

  override fun setPlan(planJson: String) {
    val entries =
      try {
        val array = JSONArray(planJson)
        (0 until array.length()).map { PlanEntry.from(array.getJSONObject(it)) }
      } catch (e: Exception) {
        return
      }
    AdhanScheduler.apply(reactApplicationContext, entries)
  }

  override fun ensureDailyRefresh() {
    AdhanRefreshWorker.ensureDaily(reactApplicationContext)
  }

  override fun getPlanInfo(): WritableMap {
    val now = System.currentTimeMillis()
    val entries = PlanStore.load(reactApplicationContext).filter { it.at > now }
    return Arguments.createMap().apply {
      putInt("count", entries.size)
      putBoolean("exact", PlanStore.wasExact(reactApplicationContext))
      putDouble("nextAt", (entries.minOfOrNull { it.at } ?: 0L).toDouble())
    }
  }

  override fun getSetupState(): WritableMap {
    val context = reactApplicationContext
    return Arguments.createMap().apply {
      putBoolean("notifications", SetupSteps.notifications(context))
      putBoolean("exactAlarms", SetupSteps.exactAlarms(context))
      putBoolean("fullScreen", SetupSteps.fullScreen(context))
      putBoolean("battery", SetupSteps.battery(context))
      putBoolean("autostartAvailable", SetupSteps.autostartAvailable(context))
    }
  }

  override fun openSetupStep(step: String) {
    SetupSteps.open(reactApplicationContext, reactApplicationContext.currentActivity, step)
  }

  override fun playPreview(voice: String) = Unit

  override fun stopPreview() = Unit

  override fun testAdhan(entryJson: String) = Unit

  override fun getCurrentAdhan(): String? = null

  override fun stopAdhan() = Unit

  override fun muteAdhan() = Unit

  override fun takeOpenRequest(): String? = OpenRequests.take()

  companion object {
    const val NAME = "TahaAdhan"
  }
}
