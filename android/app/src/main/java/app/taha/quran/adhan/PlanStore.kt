package app.taha.quran.adhan

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

/** One entry of the plan built in JS (data-model.md «PlanEntry»). */
data class PlanEntry(
  val id: String,
  val kind: String,
  /** Empty on adhkar entries (feature 7). */
  val prayer: String,
  val at: Long,
  val sound: String,
  val voice: String,
  val gradual: Boolean,
  val respectSilent: Boolean,
  val title: String,
  val body: String,
  /** The adhan screen's fields as JSON, passed to JS untouched (adhan only). */
  val screen: JSONObject?,
  /** Adhkar entries: the screen a tap opens (contracts/navigation.md of feature 7). */
  val open: String?,
  /** Short adhkar reminders: 1–31. */
  val reminderId: Int?,
  val json: JSONObject,
) {
  val isAdhan: Boolean
    get() = kind == "adhan"

  val isAdhkar: Boolean
    get() = kind == "adhkar"

  companion object {
    fun from(json: JSONObject) =
      PlanEntry(
        id = json.getString("id"),
        kind = json.getString("kind"),
        prayer = json.optString("prayer", ""),
        at = json.getLong("at"),
        sound = json.optString("sound", "adhan"),
        voice = json.optString("voice", "adhan1"),
        gradual = json.optBoolean("gradual", true),
        respectSilent = json.optBoolean("respectSilent", true),
        title = json.optString("title"),
        body = json.optString("body"),
        screen = json.optJSONObject("screen"),
        open = if (json.has("open")) json.optString("open") else null,
        reminderId = if (json.has("reminderId")) json.optInt("reminderId") else null,
        json = json,
      )

    /** Reads a JSON list; a broken entry is skipped, never thrown. */
    fun listFrom(text: String?): List<PlanEntry> {
      if (text.isNullOrEmpty()) return emptyList()
      return try {
        val array = JSONArray(text)
        (0 until array.length()).mapNotNull { i ->
          try {
            from(array.getJSONObject(i))
          } catch (e: Exception) {
            null
          }
        }
      } catch (e: Exception) {
        emptyList()
      }
    }
  }
}

/** The last plan, kept natively so alarms come back without JS (research R1, data-model.md). */
object PlanStore {
  private const val PREFS = "taha_adhan"
  private const val KEY_PLAN = "plan"
  private const val KEY_EXACT = "exact"

  private fun prefs(context: Context) =
    context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

  fun load(context: Context): List<PlanEntry> =
    PlanEntry.listFrom(prefs(context).getString(KEY_PLAN, null))

  fun find(context: Context, id: String): PlanEntry? = load(context).firstOrNull { it.id == id }

  fun save(context: Context, entries: List<PlanEntry>, exact: Boolean) {
    val array = JSONArray()
    entries.forEach { array.put(it.json) }
    prefs(context).edit().putString(KEY_PLAN, array.toString()).putBoolean(KEY_EXACT, exact).apply()
  }

  fun wasExact(context: Context): Boolean = prefs(context).getBoolean(KEY_EXACT, true)
}
