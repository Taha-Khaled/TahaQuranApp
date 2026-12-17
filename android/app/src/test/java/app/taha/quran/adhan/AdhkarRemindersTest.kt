package app.taha.quran.adhan

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** Feature 7, research R2 / tasks T009: when an adhkar reminder is still shown. */
class AdhkarRemindersTest {
  private val at = 1_800_000_000_000L

  @Test fun onTimeIsShown() = assertTrue(shouldShowAdhkar(at, at))

  @Test fun thirtyMinutesLateIsShown() = assertTrue(shouldShowAdhkar(at, at + ADHKAR_LATE_LIMIT_MS))

  @Test fun laterIsDropped() = assertFalse(shouldShowAdhkar(at, at + ADHKAR_LATE_LIMIT_MS + 1))

  @Test fun earlyClockIsShown() = assertTrue(shouldShowAdhkar(at, at - 60_000L))

  @Test fun limitIsLongerThanTheAdhans() = assertTrue(ADHKAR_LATE_LIMIT_MS > LATE_LIMIT_MS)
}
