package app.taha.quran.mushaf

import com.facebook.react.bridge.ReadableMap
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.viewmanagers.TahaMushafViewManagerDelegate
import com.facebook.react.viewmanagers.TahaMushafViewManagerInterface

/** Fabric manager of `TahaMushafView` (codegen spec src/mushaf/TahaMushafViewNativeComponent.ts). */
@ReactModule(name = TahaMushafViewManager.NAME)
class TahaMushafViewManager :
  SimpleViewManager<TahaMushafView>(), TahaMushafViewManagerInterface<TahaMushafView> {
  private val delegate = TahaMushafViewManagerDelegate(this)

  override fun getDelegate() = delegate

  override fun getName() = NAME

  override fun createViewInstance(context: ThemedReactContext) = TahaMushafView(context)

  override fun setFontSize(view: TahaMushafView, value: Int) = view.setFontSize(value)

  override fun setTarget(view: TahaMushafView, value: ReadableMap?) {
    if (value == null || !value.hasKey("ayah") || !value.hasKey("request")) return
    view.setTarget(value.getInt("ayah"), value.getInt("request"))
  }

  override fun setTextColor(view: TahaMushafView, value: Int?) {
    if (value != null) view.setColors { PageColors(value, it.titleFill, it.titleBorder, it.titleText, it.pageNumber) }
  }

  override fun setTitleFill(view: TahaMushafView, value: Int?) {
    if (value != null) view.setColors { PageColors(it.text, value, it.titleBorder, it.titleText, it.pageNumber) }
  }

  override fun setTitleBorder(view: TahaMushafView, value: Int?) {
    if (value != null) view.setColors { PageColors(it.text, it.titleFill, value, it.titleText, it.pageNumber) }
  }

  override fun setTitleText(view: TahaMushafView, value: Int?) {
    if (value != null) view.setColors { PageColors(it.text, it.titleFill, it.titleBorder, value, it.pageNumber) }
  }

  override fun setPageNumberColor(view: TahaMushafView, value: Int?) {
    if (value != null) view.setColors { PageColors(it.text, it.titleFill, it.titleBorder, it.titleText, value) }
  }

  override fun getExportedCustomDirectEventTypeConstants(): MutableMap<String, Any> =
    mutableMapOf(
      "topPageChange" to mutableMapOf("registrationName" to "onPageChange"),
      "topLayoutState" to mutableMapOf("registrationName" to "onLayoutState"),
    )

  companion object {
    const val NAME = "TahaMushafView"
  }
}
