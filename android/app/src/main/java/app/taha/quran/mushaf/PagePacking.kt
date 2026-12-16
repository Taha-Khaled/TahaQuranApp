package app.taha.quran.mushaf

import java.security.MessageDigest

/**
 * The pure part of pagination (research R5, contracts/native-mushaf.md «Rules»): no Android types,
 * so JUnit runs it on the JVM (PaginatorTest). Paginator.kt does the line breaking and feeds this.
 */

/** Kinds of a [Blocks] entry. */
const val BLOCK_BODY: Byte = 0
const val BLOCK_TITLE: Byte = 1
const val BLOCK_BASMALA: Byte = 2

/** [Blocks.offset] of a title and of a basmala (a body line holds its character offset, ≥ 0). */
const val OFFSET_TITLE = -1
const val OFFSET_BASMALA = -2

/** Global ayah count; [Pages.nextFirstAyah] of the last page. */
const val TOTAL_AYAHS = 6236

/**
 * Everything to stack, in reading order: per surah a title block, a basmala block (not for 1 and 9)
 * and the body's lines. For a body line, [ayah] is the global index of the ayah that holds its first
 * character and [inside] is true when that character is not the ayah's first. For a title or basmala,
 * [ayah] is the surah's first ayah and [inside] is false. [offset] is a body line's first character in
 * its surah body, or [OFFSET_TITLE] / [OFFSET_BASMALA].
 */
class Blocks(
  val kind: ByteArray,
  val height: IntArray,
  val ayah: IntArray,
  val inside: BooleanArray,
  val offset: IntArray = IntArray(kind.size) {
    when (kind[it]) {
      BLOCK_TITLE -> OFFSET_TITLE
      BLOCK_BASMALA -> OFFSET_BASMALA
      else -> 0
    }
  },
) {
  val size: Int get() = kind.size

  init {
    require(height.size == size && ayah.size == size && inside.size == size && offset.size == size)
  }
}

/** The result for one (size, box): one entry per page (data-model.md «Native pagination cache»). */
class Pages(
  /** Index in [Blocks] of each page's first block. */
  val startLine: IntArray,
  /** Global index of each page's first ayah (the one it continues, or the next one after a title). */
  val firstAyah: IntArray,
  /** True when the page's first line continues [firstAyah] from the page before. */
  val startsInsideAyah: BooleanArray,
  /**
   * [Blocks.offset] of every block (title, basmala or a body line's first character), so a page is
   * drawn from its own text only (research R6).
   */
  val blockOffset: IntArray,
) {
  val count: Int get() = startLine.size

  init {
    require(firstAyah.size == count && startsInsideAyah.size == count)
  }

  /** One past the last block of page [p]. */
  fun endLine(p: Int): Int = if (p + 1 < count) startLine[p + 1] else blockOffset.size

  /**
   * The page (0-based) where ayah [x] starts, never a later page where it continues (FR-013,
   * FR-020): the last page whose first ayah is ≤ x, then back over the pages that continue x.
   */
  fun pageOfAyahStart(x: Int): Int {
    var lo = 0
    var hi = count - 1
    while (lo < hi) {
      val mid = (lo + hi + 1) ushr 1
      if (firstAyah[mid] <= x) lo = mid else hi = mid - 1
    }
    var p = lo
    while (p > 0 && firstAyah[p] == x && startsInsideAyah[p]) p--
    return p
  }

  /**
   * The first ayah that starts on a page after [p]: `firstAyah[p+1]`, plus 1 when page p+1 only
   * continues it; [TOTAL_AYAHS] on the last page. The page's ayahs are [firstAyah[p], this).
   */
  fun nextFirstAyah(p: Int): Int =
    if (p + 1 >= count) TOTAL_AYAHS
    else firstAyah[p + 1] + if (startsInsideAyah[p + 1]) 1 else 0
}

/**
 * Stacks [blocks] into pages of [pageHeight] in one pass. A title (with its basmala) is never the
 * last thing on a page: it starts a new page unless it fits together with the first body line.
 * A block taller than a whole page gets a page of its own.
 */
fun packPages(blocks: Blocks, pageHeight: Int): Pages {
  var startList = IntArray(maxOf(16, blocks.size / 4))
  var pages = 0
  var y = 0
  var i = 0
  fun newPage(at: Int) {
    if (pages == startList.size) startList = startList.copyOf(pages * 2)
    startList[pages++] = at
    y = 0
  }
  while (i < blocks.size) {
    val h = blocks.height[i]
    if (blocks.kind[i] == BLOCK_TITLE) {
      // Title, its basmala and the first body line move together.
      var group = h
      var j = i + 1
      while (j < blocks.size && blocks.kind[j] == BLOCK_BASMALA) group += blocks.height[j++]
      if (j < blocks.size && blocks.kind[j] == BLOCK_BODY) group += blocks.height[j]
      if (pages == 0 || (y > 0 && y + group > pageHeight)) newPage(i)
      while (i < j) y += blocks.height[i++]
      continue
    }
    if (pages == 0 || (y > 0 && y + h > pageHeight)) newPage(i)
    y += h
    i++
  }
  val startLine = startList.copyOf(pages)
  val firstAyah = IntArray(pages) { blocks.ayah[startLine[it]] }
  val inside = BooleanArray(pages) {
    blocks.kind[startLine[it]] == BLOCK_BODY && blocks.inside[startLine[it]]
  }
  return Pages(startLine, firstAyah, inside, blocks.offset.copyOf())
}

/**
 * Bump when anything that changes the pages changes (metrics, breaking, packing), so old cache files
 * are not reused.
 */
const val PAGINATION_VERSION = 2

/** Cache key (data-model.md «Native pagination cache»): every input that changes the pages. */
fun pageCacheKey(
  sizePx: Int,
  widthPx: Int,
  heightPx: Int,
  lineHeightPx: Int,
  fontSha256: String,
  textSha256: String,
): String {
  val input = "v$PAGINATION_VERSION|$sizePx|$widthPx|$heightPx|$lineHeightPx|$fontSha256|$textSha256"
  val digest = MessageDigest.getInstance("SHA-256").digest(input.toByteArray(Charsets.UTF_8))
  return digest.take(12).joinToString("") { "%02x".format(it) }
}
