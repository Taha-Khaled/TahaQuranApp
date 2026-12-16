package app.taha.quran.calendar

import android.icu.util.GregorianCalendar
import android.icu.util.IslamicCalendar
import android.icu.util.TimeZone
import app.taha.quran.specs.NativeTahaCalendarSpec
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.WritableMap

/**
 * Hijri date from Android's own Umm al-Qura calendar (contracts/native-calendar.md, research R3).
 * No adjustment (FR-009). Pure: the same Gregorian date always gives the same Hijri date.
 */
class TahaCalendarModule(reactContext: ReactApplicationContext) :
  NativeTahaCalendarSpec(reactContext) {

  override fun hijriDate(year: Double, month: Double, day: Double): WritableMap {
    // Noon UTC of that civil date, read in UTC: no time zone or DST edge can move the day.
    val utc = TimeZone.getTimeZone("UTC")
    val gregorian = GregorianCalendar(utc)
    gregorian.clear()
    gregorian.set(year.toInt(), month.toInt() - 1, day.toInt(), 12, 0, 0)
    val islamic = IslamicCalendar(utc)
    islamic.calculationType = IslamicCalendar.CalculationType.ISLAMIC_UMALQURA
    islamic.timeInMillis = gregorian.timeInMillis
    return Arguments.createMap().apply {
      putInt("year", islamic.get(IslamicCalendar.YEAR))
      putInt("month", islamic.get(IslamicCalendar.MONTH) + 1)
      putInt("day", islamic.get(IslamicCalendar.DAY_OF_MONTH))
    }
  }

  companion object {
    const val NAME = "TahaCalendar"
  }
}
