package app.taha.quran.clipboard

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import app.taha.quran.specs.NativeTahaClipboardSpec
import com.facebook.react.bridge.ReactApplicationContext

/** «نسخ» on a dhikr card (specs/006-adhkar research R7): React Native has no clipboard in core. */
class TahaClipboardModule(reactContext: ReactApplicationContext) :
  NativeTahaClipboardSpec(reactContext) {

  override fun copy(text: String) {
    val clipboard =
      reactApplicationContext.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
    clipboard.setPrimaryClip(ClipData.newPlainText(LABEL, text))
  }

  companion object {
    const val NAME = "TahaClipboard"
    private const val LABEL = "طه"
  }
}
