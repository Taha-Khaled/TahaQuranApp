package app.taha.quran.mushaf

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.text.SpannableString
import android.text.Spanned
import android.text.TextPaint
import android.text.style.ForegroundColorSpan
import android.util.Log
import android.view.View
import androidx.core.content.res.ResourcesCompat
import app.taha.quran.R
import kotlin.math.roundToInt

/** Insets of a page around its reading area, in dp (S03 card: padding 18, 22 under the number). */
object PageInsets {
  const val TOP_DP = 18f
  const val SIDE_DP = 18f
  /** 22 padding + the page number line (12px text, 16 gap above it). */
  const val BOTTOM_DP = 56f
  const val NUMBER_BOTTOM_DP = 22f
  const val NUMBER_TEXT_DP = 12f
  const val TITLE_RADIUS_DP = 12f
}

/** Theme colors of the page (contracts/native-mushaf.md «View» props). */
class PageColors(
  val text: Int = Color.parseColor("#241A0D"),
  val titleFill: Int = Color.parseColor("#F5EBD2"),
  val titleBorder: Int = Color.parseColor("#C9A04A"),
  val titleText: Int = Color.parseColor("#8A6420"),
  val pageNumber: Int = Color.parseColor("#5E5442"),
)

/**
 * Draws pages of one pagination (research R6): each page lays out only its own text, with the same
 * parameters as [Paginator], so its lines are the ones the pages were counted with.
 */
class PageRenderer(
  context: Context,
  val text: MushafText,
  val spec: PageSpec,
  val pages: Pages,
  val colors: PageColors,
) {
  private val density = spec.density
  /** Debug builds check each page's lines against the pagination (research R5 step 7). */
  private val debuggable =
    (context.applicationInfo.flags and android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0
  private val bodyPaint = Paginator.mushafPaint(text, spec)
  private val titlePaint = TextPaint(Paint.ANTI_ALIAS_FLAG)
  private val boxFill = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL }
  private val boxStroke = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    style = Paint.Style.STROKE
    strokeWidth = MushafMetrics.TITLE_BORDER_DP * density
  }
  private val numberPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
    textSize = PageInsets.NUMBER_TEXT_DP * density
    textAlign = Paint.Align.CENTER
    typeface = uiTypeface(context)
  }
  /** Half the line's spare height goes above the text, so marks sit in the middle of the line. */
  private val halfExtra = Paginator.spacingAdd(bodyPaint, spec).coerceAtLeast(0f) / 2

  private val titles = HashMap<Int, Paginator.TitleBlock>()
  private fun title(surah: Int) =
    titles.getOrPut(surah) { Paginator.titleBlock(text, text.surahs[surah].title, spec) }

  fun draw(canvas: Canvas, p: Int, viewWidth: Int, viewHeight: Int) {
    bodyPaint.color = colors.text
    val left = PageInsets.SIDE_DP * density
    var y = PageInsets.TOP_DP * density
    val start = pages.startLine[p]
    val end = pages.endLine(p)
    var surah = text.surahOf(pages.firstAyah[p])
    var i = start
    while (i < end) {
      val off = pages.blockOffset[i]
      when {
        off == OFFSET_TITLE -> {
          if (i != start) surah++
          val t = title(surah)
          drawTitle(canvas, t, left, y)
          y += t.blockHeight
          i++
        }
        off == OFFSET_BASMALA -> {
          val basmala = text.surahs[surah].basmala ?: ""
          val layout = Paginator.centeredLayout(basmala, bodyPaint, spec)
          canvas.save()
          canvas.translate(left, y + halfExtra)
          layout.draw(canvas)
          canvas.restore()
          y += layout.lineCount * spec.lineHeightPx
          i++
        }
        else -> {
          var j = i
          while (j < end && pages.blockOffset[j] >= 0) j++
          drawBody(canvas, surah, i, j - i, left, y)
          y += (j - i) * spec.lineHeightPx
          i = j
        }
      }
    }
    // Page number at the bottom (FR-009).
    numberPaint.color = colors.pageNumber
    val baseline = viewHeight - PageInsets.NUMBER_BOTTOM_DP * density - numberPaint.descent()
    canvas.drawText(arabicDigits(p + 1), viewWidth / 2f, baseline, numberPaint)
  }

  private fun drawTitle(canvas: Canvas, t: Paginator.TitleBlock, left: Float, top: Float) {
    val half = boxStroke.strokeWidth / 2
    val rect = RectF(left + half, top + half, left + spec.widthPx - half, top + t.boxHeight - half)
    val radius = PageInsets.TITLE_RADIUS_DP * density
    boxFill.color = colors.titleFill
    boxStroke.color = colors.titleBorder
    canvas.drawRoundRect(rect, radius, radius, boxFill)
    canvas.drawRoundRect(rect, radius, radius, boxStroke)
    t.layout.paint.color = colors.titleText
    canvas.save()
    canvas.translate(left + t.inset, top + t.inset)
    t.layout.draw(canvas)
    canvas.restore()
  }

  /**
   * [count] body lines of [surah] from block [first]. The text runs one line further than drawn
   * (or to the end of the surah), so the last drawn line is justified as in the whole paragraph.
   */
  private fun drawBody(canvas: Canvas, surah: Int, first: Int, count: Int, left: Float, top: Float) {
    val body = text.surahs[surah].body
    val from = pages.blockOffset[first]
    val after = first + count
    val nextLineStart = if (after < pages.blockOffset.size) pages.blockOffset[after] else -1
    val to = if (nextLineStart > from) {
      val afterNext = if (after + 1 < pages.blockOffset.size) pages.blockOffset[after + 1] else -1
      if (afterNext > nextLineStart) afterNext else body.length
    } else {
      body.length
    }
    val piece = withAyahNumberColor(body, from, to)
    val layout = Paginator.bodyLayout(piece, bodyPaint, spec)
    if (debuggable) {
      val ok = layout.lineCount >= count &&
        (0 until count).all { k -> from + layout.getLineStart(k) == pages.blockOffset[first + k] }
      if (!ok) Log.w(TAG, "page lines differ from the pagination (surah ${surah + 1}, offset $from)")
    }
    canvas.save()
    canvas.clipRect(0f, top - spec.lineHeightPx, left + spec.widthPx + left, top + count * spec.lineHeightPx)
    canvas.translate(left, top + halfExtra)
    layout.draw(canvas)
    canvas.restore()
  }

  /** The text of [from, to) with each ayah-end mark and number in the title color (S03). */
  private fun withAyahNumberColor(body: String, from: Int, to: Int): CharSequence {
    val piece = SpannableString(body.substring(from, to))
    var at = piece.indexOf(AYAH_END)
    while (at >= 0) {
      var stop = at + AYAH_END.length
      while (stop < piece.length && piece[stop] in '٠'..'٩') stop++
      piece.setSpan(ForegroundColorSpan(colors.titleText), at + 1, stop, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
      at = piece.indexOf(AYAH_END, stop)
    }
    return piece
  }

  /** «صفحة ١٢ من ٨٤٠، سورة الكهف، من آية ٧٥» (contracts/native-mushaf.md «Accessibility»). */
  fun description(p: Int): String {
    val first = pages.firstAyah[p]
    val s = text.surahOf(first)
    val ayah = first - text.surahs[s].firstAyah + 1
    return "صفحة ${arabicDigits(p + 1)} من ${arabicDigits(pages.count)}، سورة ${text.names[s]}، من آية ${arabicDigits(ayah)}"
  }

  companion object {
    private const val TAG = "TahaMushaf"
    private const val AYAH_END = " ۝"

    fun arabicDigits(n: Int): String =
      n.toString().map { if (it in '0'..'9') '٠' + (it - '0') else it }.joinToString("")

    private var ui: Typeface? = null
    fun uiTypeface(context: Context): Typeface =
      ui ?: (ResourcesCompat.getFont(context, R.font.ibm_plex_sans_arabic) ?: Typeface.DEFAULT)
        .also { ui = it }

    /** Reading area of a page view of this size (px). */
    fun readingWidth(viewWidth: Int, density: Float) =
      viewWidth - (2 * PageInsets.SIDE_DP * density).roundToInt()
    fun readingHeight(viewHeight: Int, density: Float) =
      viewHeight - ((PageInsets.TOP_DP + PageInsets.BOTTOM_DP) * density).roundToInt()
  }
}

/** One page of the pager. */
@SuppressLint("ViewConstructor")
class MushafPageView(context: Context) : View(context) {
  private var renderer: PageRenderer? = null
  private var page = -1

  init {
    importantForAccessibility = IMPORTANT_FOR_ACCESSIBILITY_YES
    isFocusable = true
  }

  fun bind(renderer: PageRenderer, page: Int) {
    this.renderer = renderer
    this.page = page
    contentDescription = renderer.description(page)
    invalidate()
  }

  override fun onDraw(canvas: Canvas) {
    val r = renderer ?: return
    if (page !in 0 until r.pages.count) return
    r.draw(canvas, page, width, height)
  }
}
