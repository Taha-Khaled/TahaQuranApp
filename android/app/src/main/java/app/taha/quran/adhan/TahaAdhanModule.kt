package app.taha.quran.adhan

import app.taha.quran.specs.NativeTahaAdhanSpec
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.WritableMap
import org.json.JSONArray
import org.json.JSONObject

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
    AdhanPreview.endedListener = { voice ->
      emitOnPreviewEnded(Arguments.createMap().apply { putString("voice", voice) })
    }
    AdhanService.endedListener = { id ->
      emitOnAdhanEnded(Arguments.createMap().apply { putString("id", id) })
    }
  }

  override fun invalidate() {
    OpenRequests.listener = null
    AdhanService.endedListener = null
    AdhanPreview.endedListener = null
    AdhanPreview.stop()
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

  override fun playPreview(voice: String) {
    AdhanPreview.play(reactApplicationContext, voice)
  }

  override fun stopPreview() {
    AdhanPreview.stop()
  }

  /** «جرّب الأذان دلوقتي» (research R12): the alarm's fire path, now. */
  override fun testAdhan(entryJson: String) {
    val entry =
      try {
        PlanEntry.from(JSONObject(entryJson))
      } catch (e: Exception) {
        return
      }
    AdhanFire.fire(reactApplicationContext, entry)
  }

  override fun getCurrentAdhan(): String? = AdhanService.current?.toJson()

  override fun stopAdhan() {
    AdhanService.stop(reactApplicationContext)
  }

  override fun muteAdhan() {
    AdhanService.mute(reactApplicationContext)
  }

  override fun takeOpenRequest(): String? = OpenRequests.take()

  /** Feature 7 (research R3): the last short adhkar reminder shown, 0 when none. */
  override fun getLastAdhkarShown(): Double =
    AdhkarReminders.lastShownId(reactApplicationContext).toDouble()

  companion object {
    const val NAME = "TahaAdhan"
  }
}
