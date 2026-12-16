package app.taha.quran.adhan

/** What the phone is doing at the alarm's minute (research R3). */
data class PhoneState(
  /** Ringer mode is normal (not silent, not vibrate). */
  val ringerNormal: Boolean,
  /** Do Not Disturb lets everything through (filter "all"). */
  val dndAll: Boolean,
  /** A call is going on (`IN_CALL` or `IN_COMMUNICATION`). */
  val inCall: Boolean,
)

enum class AdhanAction { DROP, SILENT, TONE, ADHAN }

/** An alarm more than this late is dropped (FR-004). */
const val LATE_LIMIT_MS = 10 * 60 * 1000L

/**
 * The decision at fire time (research R3), pure so JUnit can test it. `sound` is the entry's
 * `'adhan' | 'tone' | 'silent'` (data-model.md «PlanEntry»).
 */
fun decideAdhan(
  at: Long,
  sound: String,
  respectSilent: Boolean,
  now: Long,
  phone: PhoneState,
): AdhanAction {
  if (now - at > LATE_LIMIT_MS) return AdhanAction.DROP
  if (sound == "silent") return AdhanAction.SILENT
  if (phone.inCall) return AdhanAction.SILENT
  if (respectSilent && (!phone.ringerNormal || !phone.dndAll)) return AdhanAction.SILENT
  if (sound == "tone") return AdhanAction.TONE
  return AdhanAction.ADHAN
}
