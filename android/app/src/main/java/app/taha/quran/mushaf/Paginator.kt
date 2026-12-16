package app.taha.quran.mushaf

import android.content.Context
import android.graphics.Paint
import android.text.Layout
import android.text.StaticLayout
import android.text.TextDirectionHeuristics
import android.text.TextPaint
import java.util.concurrent.Callable
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import java.util.concurrent.ThreadFactory
import kotlin.math.roundToInt

/**
 * Sizes of the S03 page (docs/design/html/S03QuranPage.html), in dp. Font sizes are dp, never sp:
 * the mushaf ignores the system font scale and has its own size bar (FR-011).
 */
object MushafMetrics {
  /** Body and basmala line height = font size × this (S03: line-height 2.1). */
  const val LINE_HEIGHT_FACTOR = 2.1f
  /** Surah title text (S03: 22px), its box padding (8) and border (1.5), and the gap below (16). */
  const val TITLE_TEXT_DP = 22f
  const val TITLE_PADDING_DP = 8f
  const val TITLE_BORDER_DP = 1.5f
  const val TITLE_GAP_DP = 16f
}

/** One pagination's inputs, in px (the reading box is the page view's size minus its padding). */
class PageSpec(
  val sizePx: Int,
  val widthPx: Int,
  val heightPx: Int,
  val density: Float,
) {
  val lineHeightPx: Int = (sizePx * MushafMetrics.LINE_HEIGHT_FACTOR).roundToInt()

  companion object {
    /** From JS layout units (dp), rounded the same way everywhere. */
    fun fromDp(context: Context, sizeDp: Int, widthDp: Double, heightDp: Double): PageSpec {
      val density = context.resources.displayMetrics.density
      return PageSpec(
        (sizeDp * density).roundToInt(),
        (widthDp * density).roundToInt(),
        (heightDp * density).roundToInt(),
        density,
      )
    }
  }
}

/**
 * Lays the whole text out into pages (research R5). The 114 surah bodies are broken into lines in
 * parallel with `StaticLayout` (simple breaking, so a page drawn from its own text alone breaks the
 * same way, R6); only line start offsets are kept. Then [packPages] stacks the blocks into pages.
 */
class Paginator(private val text: MushafText) {

  fun cacheKey(spec: PageSpec): String =
    pageCacheKey(
      spec.sizePx,
      spec.widthPx,
      spec.heightPx,
      spec.lineHeightPx,
      MushafText.FONT_SHA256,
      text.textSha256,
    )

  fun paginate(spec: PageSpec): Pages {
    val perSurah = text.surahs.indices
      .sortedByDescending { text.surahs[it].body.length } // longest first, for an even spread
      .map { i -> i to pool.submit(Callable { surahBlocks(text.surahs[i], spec) }) }
      .sortedBy { it.first }
      .map { it.second.get() }
    val total = perSurah.sumOf { it.size }
    val blocks =
      Blocks(ByteArray(total), IntArray(total), IntArray(total), BooleanArray(total), IntArray(total))
    var at = 0
    for (part in perSurah) {
      System.arraycopy(part.kind, 0, blocks.kind, at, part.size)
      System.arraycopy(part.height, 0, blocks.height, at, part.size)
      System.arraycopy(part.ayah, 0, blocks.ayah, at, part.size)
      System.arraycopy(part.inside, 0, blocks.inside, at, part.size)
      System.arraycopy(part.offset, 0, blocks.offset, at, part.size)
      at += part.size
    }
    return packPages(blocks, spec.heightPx)
  }

  /** Title, basmala and body lines of one surah (runs on a pool thread with its own paints). */
  private fun surahBlocks(surah: MushafText.Surah, spec: PageSpec): Blocks {
    val paint = mushafPaint(text, spec)
    val body = bodyLayout(surah.body, paint, spec)
    val lines = body.lineCount
    val head = if (surah.basmala == null) 1 else 2
    val n = head + lines
    val out = Blocks(ByteArray(n), IntArray(n), IntArray(n), BooleanArray(n), IntArray(n))

    out.kind[0] = BLOCK_TITLE
    out.height[0] = titleBlock(text, surah.title, spec).blockHeight
    out.ayah[0] = surah.firstAyah
    out.offset[0] = OFFSET_TITLE
    if (surah.basmala != null) {
      out.kind[1] = BLOCK_BASMALA
      out.height[1] = centeredLayout(surah.basmala, paint, spec).lineCount * spec.lineHeightPx
      out.ayah[1] = surah.firstAyah
      out.offset[1] = OFFSET_BASMALA
    }
    var k = 0 // ayah within the surah that holds the current line's first character
    for (line in 0 until lines) {
      val start = body.getLineStart(line)
      while (k + 1 < surah.ayahCount && surah.ayahStarts[k + 1] <= start) k++
      val b = head + line
      out.kind[b] = BLOCK_BODY
      out.height[b] = spec.lineHeightPx
      out.ayah[b] = surah.firstAyah + k
      out.inside[b] = start != surah.ayahStarts[k]
      out.offset[b] = start
    }
    return out
  }

  /** A surah title box: its text layout, the box height and the block height (box + gap). */
  class TitleBlock(val layout: StaticLayout, val inset: Float, val boxHeight: Float, val blockHeight: Int)

  companion object {
    /** The same title layout for pagination and drawing (MushafPageView). */
    fun titleBlock(text: MushafText, title: String, spec: PageSpec): TitleBlock {
      val inset = (MushafMetrics.TITLE_PADDING_DP + MushafMetrics.TITLE_BORDER_DP) * spec.density
      val paint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = text.typeface
        textSize = MushafMetrics.TITLE_TEXT_DP * spec.density
      }
      val width = (spec.widthPx - 2 * inset).roundToInt().coerceAtLeast(1)
      val layout = StaticLayout.Builder.obtain(title, 0, title.length, paint, width)
        .setAlignment(Layout.Alignment.ALIGN_CENTER)
        .setTextDirection(TextDirectionHeuristics.RTL)
        .setIncludePad(false)
        .build()
      val box = layout.height + 2 * inset
      return TitleBlock(layout, inset, box, (box + MushafMetrics.TITLE_GAP_DP * spec.density).roundToInt())
    }

    /** Fixed pool, cores − 1 and at least 2 (research R5). */
    val pool: ExecutorService by lazy {
      val threads = maxOf(2, Runtime.getRuntime().availableProcessors() - 1)
      var n = 0
      Executors.newFixedThreadPool(threads, ThreadFactory { r ->
        Thread(r, "mushaf-layout-${n++}").apply { priority = Thread.NORM_PRIORITY - 1 }
      })
    }

    fun mushafPaint(text: MushafText, spec: PageSpec): TextPaint =
      TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = text.typeface
        textSize = spec.sizePx.toFloat()
      }

    /** Extra spacing that makes every line exactly [PageSpec.lineHeightPx] tall. */
    fun spacingAdd(paint: TextPaint, spec: PageSpec): Float {
      val fm = paint.fontMetricsInt
      return (spec.lineHeightPx - (fm.descent - fm.ascent)).toFloat()
    }

    /** The body's line breaking; page views use the same builder for their own text (R6). */
    fun bodyLayout(body: CharSequence, paint: TextPaint, spec: PageSpec): StaticLayout =
      StaticLayout.Builder.obtain(body, 0, body.length, paint, spec.widthPx)
        .setAlignment(Layout.Alignment.ALIGN_NORMAL)
        .setTextDirection(TextDirectionHeuristics.RTL)
        .setBreakStrategy(Layout.BREAK_STRATEGY_SIMPLE)
        .setHyphenationFrequency(Layout.HYPHENATION_FREQUENCY_NONE)
        .setJustificationMode(Layout.JUSTIFICATION_MODE_INTER_WORD)
        .setIncludePad(false)
        .setLineSpacing(spacingAdd(paint, spec), 1f)
        .build()

    fun centeredLayout(line: CharSequence, paint: TextPaint, spec: PageSpec): StaticLayout =
      StaticLayout.Builder.obtain(line, 0, line.length, paint, spec.widthPx)
        .setAlignment(Layout.Alignment.ALIGN_CENTER)
        .setTextDirection(TextDirectionHeuristics.RTL)
        .setBreakStrategy(Layout.BREAK_STRATEGY_SIMPLE)
        .setHyphenationFrequency(Layout.HYPHENATION_FREQUENCY_NONE)
        .setIncludePad(false)
        .setLineSpacing(spacingAdd(paint, spec), 1f)
        .build()
  }
}
