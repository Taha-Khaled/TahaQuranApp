package app.taha.quran.mushaf

import android.annotation.SuppressLint
import android.view.ViewGroup
import android.widget.FrameLayout
import androidx.recyclerview.widget.RecyclerView
import androidx.viewpager2.widget.ViewPager2
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactContext
import com.facebook.react.bridge.WritableMap
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.UIManagerHelper
import com.facebook.react.uimanager.events.Event
import kotlin.math.roundToInt

/**
 * `TahaMushafView` (contracts/native-mushaf.md «View», research R6): a right-to-left ViewPager2 of
 * pages. Pagination runs on [MushafEngine.work]; the old pages stay on screen until the new ones are
 * ready. Every jump lands on the page where its ayah starts (`pageOfAyahStart`).
 */
@SuppressLint("ViewConstructor")
class TahaMushafView(private val reactContext: ThemedReactContext) : FrameLayout(reactContext) {
  /** Loaded on the work thread the first time (the text is 1.4 MB): never on the UI thread. */
  private val engine by lazy { MushafEngine.get(reactContext) }
  private val adapter = PagesAdapter()
  private val pager = ViewPager2(reactContext).apply {
    layoutDirection = LAYOUT_DIRECTION_RTL // page 1 on the right, the next page comes from the left
    offscreenPageLimit = 1
    adapter = this@TahaMushafView.adapter
  }

  private var fontSizeDp = 26
  private var colors = PageColors()
  private var renderer: PageRenderer? = null
  private var requestedSpec: PageSpec? = null
  private var generation = 0

  /** The ayah to keep on screen: the last jump target, or the first ayah of the page shown. */
  private var anchorAyah = 0
  private var lastRequest = Int.MIN_VALUE

  init {
    addView(pager, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT))
    pager.registerOnPageChangeCallback(
      object : ViewPager2.OnPageChangeCallback() {
        override fun onPageSelected(position: Int) {
          val r = renderer ?: return
          if (position !in 0 until r.pages.count) return
          anchorAyah = r.pages.firstAyah[position]
          emitPageChange(position)
        }
      },
    )
  }

  // --- props ---

  fun setFontSize(size: Int) {
    if (size == fontSizeDp) return
    fontSizeDp = size
    schedulePagination()
  }

  fun setTarget(ayah: Int, request: Int) {
    if (request == lastRequest) return
    lastRequest = request
    anchorAyah = ayah.coerceIn(0, TOTAL_AYAHS - 1)
    // During a pagination the jump happens when the new pages arrive.
    val r = renderer ?: return
    if (r.spec != requestedSpec) return
    jumpTo(r, anchorAyah)
  }

  fun setColors(update: (PageColors) -> PageColors) {
    colors = update(colors)
    renderer?.let { old ->
      renderer = PageRenderer(context, old.text, old.spec, old.pages, colors)
      adapter.notifyDataSetChanged()
    }
  }

  // --- layout ---

  // RN does not lay out views it did not create, so the pager is measured here (as pager libraries do).
  private val measureAndLayout = Runnable {
    measure(
      MeasureSpec.makeMeasureSpec(width, MeasureSpec.EXACTLY),
      MeasureSpec.makeMeasureSpec(height, MeasureSpec.EXACTLY),
    )
    layout(left, top, right, bottom)
  }

  override fun requestLayout() {
    super.requestLayout()
    post(measureAndLayout)
  }

  override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
    super.onSizeChanged(w, h, oldw, oldh)
    schedulePagination()
  }

  private fun currentSpec(): PageSpec? {
    val density = resources.displayMetrics.density
    val w = PageRenderer.readingWidth(width, density)
    val h = PageRenderer.readingHeight(height, density)
    if (w <= 0 || h <= 0) return null
    return PageSpec((fontSizeDp * density).roundToInt(), w, h, density)
  }

  private fun sameSpec(a: PageSpec?, b: PageSpec?) =
    a != null && b != null && a.sizePx == b.sizePx && a.widthPx == b.widthPx && a.heightPx == b.heightPx

  private fun schedulePagination() {
    val spec = currentSpec() ?: return
    if (sameSpec(spec, requestedSpec)) return
    requestedSpec = spec
    val gen = ++generation
    emitLayoutState("laying-out", renderer?.pages?.count ?: 0)
    MushafEngine.work.execute {
      val pages = try {
        engine.pages(spec)
      } catch (_e: Exception) {
        return@execute
      }
      post {
        if (gen != generation) return@post
        val r = PageRenderer(context, engine.text, spec, pages, colors)
        renderer = r
        adapter.notifyDataSetChanged()
        emitLayoutState("ready", pages.count)
        jumpTo(r, anchorAyah)
      }
      warmNeighbours(spec)
    }
  }

  /** Research R5 step 6: the sizes ±2 are computed in the background after a size change. */
  private fun warmNeighbours(spec: PageSpec) {
    for (delta in intArrayOf(2, -2)) {
      val size = fontSizeDp + delta
      if (size !in 18..44) continue
      val neighbour = PageSpec((size * spec.density).roundToInt(), spec.widthPx, spec.heightPx, spec.density)
      MushafEngine.work.execute {
        try {
          engine.pages(neighbour)
        } catch (_e: Exception) {
          // Only a warm-up.
        }
      }
    }
  }

  private fun jumpTo(r: PageRenderer, ayah: Int) {
    val page = r.pages.pageOfAyahStart(ayah)
    if (pager.currentItem != page) pager.setCurrentItem(page, false)
    // onPageSelected also fires when the page index changed; this covers the same index too.
    emitPageChange(page)
  }

  // --- events ---

  private fun emitPageChange(page: Int) {
    val r = renderer ?: return
    emit(
      "topPageChange",
      Arguments.createMap().apply {
        putInt("page", page + 1)
        putInt("pageCount", r.pages.count)
        putInt("firstAyah", r.pages.firstAyah[page])
        putInt("nextFirstAyah", r.pages.nextFirstAyah(page))
      },
    )
  }

  private fun emitLayoutState(state: String, pageCount: Int) {
    emit(
      "topLayoutState",
      Arguments.createMap().apply {
        putString("state", state)
        putInt("pageCount", pageCount)
      },
    )
  }

  private fun emit(name: String, data: WritableMap) {
    val ctx = reactContext as ReactContext
    UIManagerHelper.getEventDispatcherForReactTag(ctx, id)
      ?.dispatchEvent(MushafEvent(UIManagerHelper.getSurfaceId(ctx), id, name, data))
  }

  private class MushafEvent(
    surfaceId: Int,
    viewTag: Int,
    private val name: String,
    private val data: WritableMap,
  ) : Event<MushafEvent>(surfaceId, viewTag) {
    override fun getEventName() = name
    override fun getEventData(): WritableMap = data
    // Every page change matters (position, header): never merged.
    override fun canCoalesce() = false
  }

  // --- pages ---

  private class PageHolder(val view: MushafPageView) : RecyclerView.ViewHolder(view)

  private inner class PagesAdapter : RecyclerView.Adapter<PageHolder>() {
    override fun getItemCount() = renderer?.pages?.count ?: 0

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): PageHolder {
      val view = MushafPageView(parent.context)
      view.layoutParams = ViewGroup.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.MATCH_PARENT,
      )
      return PageHolder(view)
    }

    override fun onBindViewHolder(holder: PageHolder, position: Int) {
      renderer?.let { holder.view.bind(it, position) }
    }
  }
}
