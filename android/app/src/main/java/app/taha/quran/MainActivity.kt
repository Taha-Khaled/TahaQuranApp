package app.taha.quran

import android.content.Intent
import android.os.Bundle
import app.taha.quran.adhan.OpenRequests
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.swmansion.rnscreens.fragment.restoration.RNScreensFragmentFactory
import com.zoontek.rnbootsplash.RNBootSplash

class MainActivity : ReactActivity() {

  /** Name of the main component registered from JavaScript (app.json "name"). */
  override fun getMainComponentName(): String = "Taha"

  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName)

  override fun onCreate(savedInstanceState: Bundle?) {
    // react-native-screens >= 4.16: restore fragments safely.
    supportFragmentManager.fragmentFactory = RNScreensFragmentFactory()
    // Launch screen until JS hides it (FR-001, research R8).
    RNBootSplash.init(this, R.style.BootTheme)
    super.onCreate(savedInstanceState)
    // A notification asked to open a screen (feature 4, contracts/navigation.md).
    OpenRequests.handle(intent)
  }

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
    OpenRequests.handle(intent)
  }
}
