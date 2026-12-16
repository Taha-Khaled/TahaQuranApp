package app.taha.quran.mushaf

import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.math.roundToInt
import kotlin.random.Random

/** research R5, contracts/native-mushaf.md «Rules», tasks T015: packing and the page lookups. */
class PaginatorTest {

  /** Builds [Blocks] by hand; heights in px. */
  private class Builder {
    val kind = ArrayList<Byte>()
    val height = ArrayList<Int>()
    val ayah = ArrayList<Int>()
    val inside = ArrayList<Boolean>()

    fun add(k: Byte, h: Int, a: Int, i: Boolean) = apply {
      kind += k; height += h; ayah += a; inside += i
    }
    fun title(firstAyah: Int, h: Int = 30) = add(BLOCK_TITLE, h, firstAyah, false)
    fun basmala(firstAyah: Int, h: Int = 10) = add(BLOCK_BASMALA, h, firstAyah, false)
    fun line(a: Int, inside: Boolean = false, h: Int = 10) = add(BLOCK_BODY, h, a, inside)

    fun build() = Blocks(kind.toByteArray(), height.toIntArray(), ayah.toIntArray(), inside.toBooleanArray())
  }

  private fun blocks(f: Builder.() -> Unit) = Builder().apply(f).build()

  @Test fun exactFitStaysOnOnePage() {
    val b = blocks { title(0); line(0); line(1); line(2) } // 30 + 3 × 10 = 60
    assertEquals(1, packPages(b, 60).count)
    assertEquals(2, packPages(b, 59).count)
  }

  @Test fun titleIsNeverLastOnAPage() {
    // Page 1 has room for the title (30) but not for the title and the first body line (40).
    val b = blocks { title(0); line(0); line(0, true); line(1); title(2); line(2); line(3) }
    val pages = packPages(b, 80)
    assertArrayEquals(intArrayOf(0, 4), pages.startLine)
    assertEquals(2, pages.firstAyah[1])
    assertEquals(false, pages.startsInsideAyah[1])
  }

  @Test fun basmalaMovesWithItsTitle() {
    // 40 used; title + basmala + first line = 50 does not fit in the 40 left.
    val b = blocks { title(0); line(0); title(1); basmala(1); line(1) }
    val pages = packPages(b, 80)
    assertArrayEquals(intArrayOf(0, 2), pages.startLine)
    // With room for all three, they stay.
    assertEquals(1, packPages(b, 90).count)
  }

  @Test fun pageStartingMidAyahHasThatAyahFirst() {
    val b = blocks { title(0); line(0); line(0, true); line(0, true); line(1) }
    val pages = packPages(b, 50) // title + 2 lines; then line 3 continues ayah 0
    assertEquals(2, pages.count)
    assertEquals(0, pages.firstAyah[1])
    assertTrue(pages.startsInsideAyah[1])
  }

  @Test fun pageStartingWithATitleHasTheNextSurahsFirstAyah() {
    val b = blocks { title(0); line(0); line(6); title(7); basmala(7); line(7) }
    val pages = packPages(b, 50)
    assertEquals(7, pages.firstAyah[1])
    assertEquals(false, pages.startsInsideAyah[1])
  }

  @Test fun pageOfAyahStartOnFirstMiddleAndLast() {
    val b = blocks {
      title(0); line(0); line(1); line(2)            // page 0
      line(2, true); line(3); line(4); line(5)       // page 1 (6 lines of 10)
      line(6); line(6, true); line(7); line(8)       // line(7) opens page 2
    }
    val pages = packPages(b, 60)
    assertEquals(3, pages.count)
    assertEquals(0, pages.pageOfAyahStart(0))
    assertEquals(0, pages.pageOfAyahStart(2)) // starts on page 0, continues on page 1
    assertEquals(1, pages.pageOfAyahStart(3))
    assertEquals(2, pages.pageOfAyahStart(8))
    assertEquals(2, pages.pageOfAyahStart(TOTAL_AYAHS - 1))
  }

  @Test fun nextFirstAyahIsTheFirstAyahThatStartsLater() {
    val b = blocks {
      title(0); line(0); line(1); line(2)            // page 0: ayahs 0–2
      line(2, true); line(3); line(4); line(5)       // page 1: continues 2, then 3–7
      line(6); line(7); line(8); line(9)             // page 2 (last): 8–9
    }
    val pages = packPages(b, 60)
    assertEquals(3, pages.nextFirstAyah(0)) // page 1 only continues ayah 2
    assertEquals(8, pages.nextFirstAyah(1))
    assertEquals(TOTAL_AYAHS, pages.nextFirstAyah(2))
    for (p in 0 until pages.count) assertTrue(pages.nextFirstAyah(p) > pages.firstAyah[p])
  }

  /** Size 44 dp at density 2.75: an ayah like Al-Baqarah 282 fills more than two pages. */
  private fun longAyahPages(startsMidPage: Boolean, startsMidLine: Boolean): Pair<Pages, Int> {
    val size = (44 * 2.75f).roundToInt()
    val lh = (size * MushafMetrics.LINE_HEIGHT_FACTOR).roundToInt()
    val long = 288 // Al-Baqarah 282 = global 7 + 282 − 1
    val b = blocks {
      title(long - 2, h = 2 * lh)
      if (startsMidPage) {
        line(long - 2, h = lh)
        // The long ayah starts at a line start, or in the middle of this line.
        line(long - 1, h = lh)
      }
      line(long, inside = startsMidLine, h = lh)
      repeat(16) { line(long, inside = true, h = lh) }
      line(long + 1, h = lh)
    }
    return packPages(b, 6 * lh) to long
  }

  @Test fun longAyahJumpsToItsFirstPage() {
    val (pages, long) = longAyahPages(startsMidPage = false, startsMidLine = false)
    // Title (2 lines) + 4 lines, then 6 lines, 6 lines, …: the ayah is first on pages 0, 1, 2.
    assertTrue(pages.count >= 4)
    assertEquals(long, pages.firstAyah[1])
    assertEquals(long, pages.firstAyah[2])
    assertArrayEquals(booleanArrayOf(true, true), booleanArrayOf(pages.startsInsideAyah[1], pages.startsInsideAyah[2]))
    assertEquals(0, pages.pageOfAyahStart(long))
  }

  @Test fun longAyahStartingAtTheTopOfAPage() {
    // No title before it: the first page starts with the ayah itself.
    val size = (44 * 2.75f).roundToInt()
    val lh = (size * MushafMetrics.LINE_HEIGHT_FACTOR).roundToInt()
    val b = blocks {
      title(10, h = 2 * lh); repeat(4) { line(10, inside = it > 0, h = lh) }
      line(11, h = lh); repeat(17) { line(11, inside = true, h = lh) }
      line(12, h = lh)
    }
    val pages = packPages(b, 6 * lh)
    // Page 1 starts with ayah 11's first line; pages 2 and 3 continue it.
    assertEquals(11, pages.firstAyah[1])
    assertArrayEquals(
      booleanArrayOf(false, true, true),
      booleanArrayOf(pages.startsInsideAyah[1], pages.startsInsideAyah[2], pages.startsInsideAyah[3]),
    )
    assertEquals(11, pages.firstAyah[2])
    assertEquals(11, pages.firstAyah[3])
    assertEquals(1, pages.pageOfAyahStart(11))
    assertEquals(12, pages.nextFirstAyah(1))
    assertEquals(12, pages.nextFirstAyah(2))
  }

  @Test fun longAyahStartingMidPageAfterAnotherAyah() {
    for (midLine in listOf(false, true)) {
      val (pages, long) = longAyahPages(startsMidPage = true, startsMidLine = midLine)
      assertEquals("midLine=$midLine", 0, pages.pageOfAyahStart(long))
      assertEquals(long, pages.firstAyah[1])
      assertTrue(pages.startsInsideAyah[1])
    }
  }

  @Test fun cacheKeyChangesWithEachInput() {
    val base: List<Any> = listOf(72, 900, 1500, 151, "font", "text")
    fun key(v: List<Any>) =
      pageCacheKey(v[0] as Int, v[1] as Int, v[2] as Int, v[3] as Int, v[4] as String, v[5] as String)
    val k = key(base)
    assertEquals(k, key(base))
    for (i in base.indices) {
      val changed = base.toMutableList()
      changed[i] = if (changed[i] is Int) (changed[i] as Int) + 1 else "${changed[i]}x"
      assertNotEquals("input $i", k, key(changed))
    }
  }

  /**
   * SC-003, FR-013, FR-020: for random line breaks at every size and three page heights, every ayah
   * maps through pageOfAyahStart to the page that holds its first character.
   */
  @Test fun everyAyahJumpsToThePageWhereItStarts() {
    for (seed in 1..20) {
      val random = Random(seed)
      val lengths = IntArray(TOTAL_AYAHS) { 20 + random.nextInt(if (it == 288) 2400 else 700) }
      for (sizeDp in 18..44 step 2) {
        val sizePx = (sizeDp * 2.75f).roundToInt()
        val line = (sizePx * MushafMetrics.LINE_HEIGHT_FACTOR).roundToInt()
        val perLine = 3000 / sizeDp // characters per line
        val (b, startBlock) = synthetic(lengths, perLine, line, random)
        for (height in intArrayOf(1100, 1500, 1900)) {
          val pages = packPages(b, height)
          for (a in 0 until TOTAL_AYAHS) {
            val expected = pageOfBlock(pages, startBlock[a])
            assertEquals("seed $seed size $sizeDp height $height ayah $a", expected, pages.pageOfAyahStart(a))
            assertTrue(pages.nextFirstAyah(expected) > a)
          }
        }
      }
    }
  }

  /** The page that holds [block]: the last page starting at or before it. */
  private fun pageOfBlock(pages: Pages, block: Int): Int {
    var lo = 0
    var hi = pages.count - 1
    while (lo < hi) {
      val mid = (lo + hi + 1) ushr 1
      if (pages.startLine[mid] <= block) lo = mid else hi = mid - 1
    }
    return lo
  }

  /** Blocks for the real surah sizes with lines cut every [perLine] characters. */
  private fun synthetic(lengths: IntArray, perLine: Int, line: Int, random: Random): Pair<Blocks, IntArray> {
    val b = Builder()
    val startBlock = IntArray(TOTAL_AYAHS)
    var first = 0
    for ((s, count) in SURAH_AYAHS.withIndex()) {
      b.title(first, h = 2 * line + random.nextInt(line))
      if (s != 0 && s != 8) b.basmala(first, h = line * (1 + random.nextInt(2)))
      val offsets = IntArray(count)
      var len = 0
      for (k in 0 until count) {
        if (k > 0) len += 1
        offsets[k] = len
        len += lengths[first + k]
      }
      var k = 0
      var start = 0
      val firstLine = b.kind.size
      while (start < len) {
        while (k + 1 < count && offsets[k + 1] <= start) k++
        b.line(first + k, inside = start != offsets[k], h = line)
        start += perLine
      }
      for (k2 in 0 until count) startBlock[first + k2] = firstLine + offsets[k2] / perLine
      first += count
    }
    return b.build() to startBlock
  }

  companion object {
    /** Ayahs per surah (the Complex text; data/quran-report.md). */
    val SURAH_AYAHS = intArrayOf(
      7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98, 135,
      112, 78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88, 75, 85, 54, 53, 89,
      59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55, 78, 96, 29, 22, 24, 13, 14, 11, 11, 18, 12, 12, 30,
      52, 52, 44, 28, 28, 20, 56, 40, 31, 50, 40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15,
      21, 11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6,
    )

    init {
      check(SURAH_AYAHS.size == 114 && SURAH_AYAHS.sum() == TOTAL_AYAHS)
    }
  }
}
