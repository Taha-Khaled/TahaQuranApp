package app.taha.quran.mushaf

import app.taha.quran.specs.NativeTahaMushafSpec
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext

/**
 * TahaMushaf (contracts/native-mushaf.md «Module»). JS never receives page arrays: jumps go through
 * the view's `target` prop and the bookmark button reads `onPageChange`.
 */
class TahaMushafModule(reactContext: ReactApplicationContext) :
  NativeTahaMushafSpec(reactContext) {

  /** Computes and caches the pages for a size in the background (the neighbour sizes, R5). */
  override fun warm(fontSize: Double, width: Double, height: Double) {
    val context = reactApplicationContext
    MushafEngine.work.execute {
      try {
        val spec = PageSpec.fromDp(context, fontSize.toInt(), width, height)
        MushafEngine.get(context).pages(spec)
      } catch (e: Exception) {
        // A warm-up only; the view computes the pages again when it needs them.
      }
    }
  }

  /**
   * TEMPORARY (quickstart §0, task T016; removed before the UI work): clears the cache, then per
   * size 18, 26, 44 paginates cold, reads it back from the cache file, and times 1000
   * `pageOfAyahStart(6235)` lookups. Everything is timed here, in native code.
   */
  override fun debugTiming(width: Double, height: Double, promise: Promise) {
    val context = reactApplicationContext
    MushafEngine.work.execute {
      try {
        val textStart = System.nanoTime()
        val engine = MushafEngine.get(context) // loads the text once (not part of the rows)
        val textMs = (System.nanoTime() - textStart) / 1e6
        engine.cache.clear()
        val rows = Arguments.createArray()
        for (size in intArrayOf(18, 26, 44)) {
          val spec = PageSpec.fromDp(context, size, width, height)
          val key = engine.paginator.cacheKey(spec)

          val coldStart = System.nanoTime()
          val pages = engine.paginator.paginate(spec)
          engine.cache.put(key, pages)
          val coldMs = (System.nanoTime() - coldStart) / 1e6

          engine.cache.forgetMemory()
          val cachedStart = System.nanoTime()
          val fromFile = engine.cache.get(key) ?: error("cache miss")
          val cachedMs = (System.nanoTime() - cachedStart) / 1e6

          var sink = 0
          val lookupStart = System.nanoTime()
          repeat(1000) { sink += fromFile.pageOfAyahStart(TOTAL_AYAHS - 1) }
          val lookupUs = (System.nanoTime() - lookupStart) / 1e3 / 1000
          check(sink >= 0)

          rows.pushMap(
            Arguments.createMap().apply {
              putInt("size", size)
              putDouble("coldMs", coldMs)
              putDouble("cachedMs", cachedMs)
              putInt("pageCount", fromFile.count)
              putDouble("lookupUs", lookupUs)
              putDouble("textMs", textMs)
            },
          )
        }
        promise.resolve(rows)
      } catch (e: Exception) {
        promise.reject("E_MUSHAF_TIMING", e.message, e)
      }
    }
  }

  companion object {
    const val NAME = "TahaMushaf"
  }
}
