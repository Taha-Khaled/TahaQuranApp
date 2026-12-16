package app.taha.quran.mushaf

import java.io.File
import java.nio.ByteBuffer

/**
 * Pagination results on disk (data-model.md «Native pagination cache»): `files/mushaf/pages-<key>.bin`
 * holding `pageStartLine[]`, `pageFirstAyah[]`, `pageStartsInsideAyah[]` and `blockOffset[]`. The last [KEEP] files
 * are kept; the current one is also held in memory. Not user data: safe to delete, rebuilt on demand.
 */
class PageCache(private val dir: File) {
  @Volatile private var current: Pair<String, Pages>? = null

  @Synchronized
  fun get(key: String): Pages? {
    current?.let { if (it.first == key) return it.second }
    val file = fileOf(key)
    if (!file.isFile) return null
    val pages = try {
      read(file)
    } catch (e: Exception) {
      file.delete()
      return null
    }
    file.setLastModified(System.currentTimeMillis())
    current = key to pages
    return pages
  }

  @Synchronized
  fun put(key: String, pages: Pages) {
    dir.mkdirs()
    val tmp = File(dir, "pages-$key.tmp")
    val n = pages.count
    val buffer = ByteBuffer.allocate(4 * (4 + 2 * n + pages.blockOffset.size) + n)
    buffer.putInt(MAGIC).putInt(PAGINATION_VERSION).putInt(n).putInt(pages.blockOffset.size)
    buffer.asIntBuffer().put(pages.startLine).put(pages.firstAyah).put(pages.blockOffset)
    buffer.position(buffer.position() + 4 * (2 * n + pages.blockOffset.size))
    for (v in pages.startsInsideAyah) buffer.put((if (v) 1 else 0).toByte())
    tmp.writeBytes(buffer.array())
    val file = fileOf(key)
    file.delete()
    tmp.renameTo(file)
    current = key to pages
    prune()
  }

  /** Forgets everything (the temporary timing screen measures cold runs). */
  @Synchronized
  fun clear() {
    current = null
    dir.listFiles()?.forEach { if (it.name.startsWith("pages-")) it.delete() }
  }

  /** Drops the in-memory copy only, so the next [get] reads the file. */
  @Synchronized
  fun forgetMemory() {
    current = null
  }

  private fun prune() {
    val files = dir.listFiles { f -> f.name.startsWith("pages-") && f.name.endsWith(".bin") } ?: return
    files.sortedByDescending { it.lastModified() }.drop(KEEP).forEach { it.delete() }
  }

  private fun fileOf(key: String) = File(dir, "pages-$key.bin")

  /** One read of the whole file (a few hundred KB), then bulk int copies. */
  private fun read(file: File): Pages {
    val buffer = ByteBuffer.wrap(file.readBytes())
    check(buffer.int == MAGIC && buffer.int == PAGINATION_VERSION)
    val n = buffer.int
    val blocks = buffer.int
    check(n in 1..1_000_000 && blocks in n..10_000_000)
    check(buffer.remaining() == 4 * (2 * n + blocks) + n)
    val ints = buffer.asIntBuffer()
    val startLine = IntArray(n).also { ints.get(it) }
    val firstAyah = IntArray(n).also { ints.get(it) }
    val blockOffset = IntArray(blocks).also { ints.get(it) }
    buffer.position(buffer.position() + 4 * (2 * n + blocks))
    val inside = BooleanArray(n) { buffer.get() != 0.toByte() }
    return Pages(startLine, firstAyah, inside, blockOffset)
  }

  companion object {
    const val KEEP = 4
    private const val MAGIC = 0x54484D50 // "THMP"
  }
}
