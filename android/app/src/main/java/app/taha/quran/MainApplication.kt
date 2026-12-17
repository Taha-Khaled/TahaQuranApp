package app.taha.quran

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.common.assets.ReactFontManager
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.facebook.react.modules.i18nmanager.I18nUtil
import app.taha.quran.adhan.AdhanActivity
import app.taha.quran.adhan.TahaAdhanPackage
import app.taha.quran.calendar.TahaCalendarPackage
import app.taha.quran.clipboard.TahaClipboardPackage
import app.taha.quran.compass.TahaCompassPackage
import app.taha.quran.location.TahaLocationPackage
import app.taha.quran.mushaf.TahaMushafPackage

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      // App's own native modules are not autolinked, so they are added here.
      packageList =
        PackageList(this).packages.apply {
          add(TahaLocationPackage())
          add(TahaCalendarPackage())
          add(TahaCompassPackage())
          add(TahaAdhanPackage())
          add(TahaMushafPackage())
          add(TahaClipboardPackage())
        },
    )
  }

  override fun onCreate() {
    super.onCreate()

    // The app is Arabic-only and right-to-left on every phone, from the very first frame
    // (FR-005, research R3). Set natively so no restart is needed on first launch.
    val i18n = I18nUtil.instance
    i18n.allowRTL(this, true)
    i18n.forceRTL(this, true)

    // Font families with several weights (research R6). JS uses these names in fontFamily.
    val fonts = ReactFontManager.getInstance()
    fonts.addCustomFont(this, "IBMPlexSansArabic", R.font.ibm_plex_sans_arabic)
    fonts.addCustomFont(this, "Amiri", R.font.amiri)

    loadReactNative(this)
    // Feature 4: knows when the app is in front, to open the adhan screen directly (research R5).
    AdhanActivity.track(this)
  }
}
