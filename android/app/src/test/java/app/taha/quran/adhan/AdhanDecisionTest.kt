package app.taha.quran.adhan

import org.junit.Assert.assertEquals
import org.junit.Test

/** research R3 / tasks T022: the decision at the alarm's minute. */
class AdhanDecisionTest {
  private val at = 1_800_000_000_000L
  private val normal = PhoneState(ringerNormal = true, dndAll = true, inCall = false)
  private val silentRinger = normal.copy(ringerNormal = false)
  private val dnd = normal.copy(dndAll = false)
  private val call = normal.copy(inCall = true)

  private fun decide(
    sound: String = "adhan",
    respectSilent: Boolean = true,
    now: Long = at,
    phone: PhoneState = normal,
  ) = decideAdhan(at, sound, respectSilent, now, phone)

  @Test fun onTimeIsAdhan() = assertEquals(AdhanAction.ADHAN, decide())

  @Test fun tenMinutesLateStillPlays() =
    assertEquals(AdhanAction.ADHAN, decide(now = at + LATE_LIMIT_MS))

  @Test fun moreThanTenMinutesLateIsDropped() =
    assertEquals(AdhanAction.DROP, decide(now = at + LATE_LIMIT_MS + 1))

  @Test fun silentBellIsSilent() = assertEquals(AdhanAction.SILENT, decide(sound = "silent"))

  @Test fun silentRingerRespected() =
    assertEquals(AdhanAction.SILENT, decide(phone = silentRinger))

  @Test fun silentRingerIgnoredWhenAlwaysPlay() =
    assertEquals(AdhanAction.ADHAN, decide(respectSilent = false, phone = silentRinger))

  @Test fun dndCountsAsSilent() = assertEquals(AdhanAction.SILENT, decide(phone = dnd))

  @Test fun dndIgnoredWhenAlwaysPlay() =
    assertEquals(AdhanAction.ADHAN, decide(respectSilent = false, phone = dnd))

  @Test fun callIsAlwaysSilent() {
    assertEquals(AdhanAction.SILENT, decide(phone = call))
    assertEquals(AdhanAction.SILENT, decide(respectSilent = false, phone = call))
    assertEquals(AdhanAction.SILENT, decide(sound = "tone", phone = call))
  }

  @Test fun toneVoiceIsTone() = assertEquals(AdhanAction.TONE, decide(sound = "tone"))

  @Test fun toneOnSilentRingerIsSilent() =
    assertEquals(AdhanAction.SILENT, decide(sound = "tone", phone = silentRinger))

  @Test fun lateSilentIsDropped() =
    assertEquals(AdhanAction.DROP, decide(sound = "silent", now = at + LATE_LIMIT_MS + 1))
}
