package app.taha.quran.mushaf

import android.content.Context
import java.io.File
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

/**
 * One per process: the text, the paginator and the page cache (research R5). [pages] blocks; call
 * it on [work], never on the layout pool (it waits for that pool).
 */
class MushafEngine private constructor(context: Context) {
  val text: MushafText = MushafText.get(context)
  val paginator = Paginator(text)
  val cache = PageCache(File(context.filesDir, "mushaf"))

  /** The pages for [spec], from the cache or computed and stored. */
  fun pages(spec: PageSpec): Pages {
    val key = paginator.cacheKey(spec)
    return cache.get(key) ?: paginator.paginate(spec).also { cache.put(key, it) }
  }

  companion object {
    @Volatile private var instance: MushafEngine? = null

    fun get(context: Context): MushafEngine =
      instance ?: synchronized(this) {
        instance ?: MushafEngine(context.applicationContext).also { instance = it }
      }

    /** One background thread for pagination requests (they then fan out on the layout pool). */
    val work: ExecutorService by lazy {
      Executors.newSingleThreadExecutor { r -> Thread(r, "mushaf-work") }
    }
  }
}
