package app.taha.quran.mushaf

import java.io.BufferedInputStream
import java.io.BufferedOutputStream
import java.io.DataInputStream
import java.io.DataOutputStream
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream

/**
 * Pagination results on disk (data-model.md «Native pagination cache»): `files/mushaf/pages-<key>.bin`
 * holding `pageStartLine[]`, `pageFirstAyah[]` and `pageStartsInsideAyah[]`. The last [KEEP] files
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
    DataOutputStream(BufferedOutputStream(FileOutputStream(tmp), 1 shl 16)).use { out ->
      out.writeInt(MAGIC)
      out.writeInt(PAGINATION_VERSION)
      out.writeInt(pages.count)
      for (v in pages.startLine) out.writeInt(v)
      for (v in pages.firstAyah) out.writeInt(v)
      for (v in pages.startsInsideAyah) out.writeBoolean(v)
    }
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

  private fun read(file: File): Pages =
    DataInputStream(BufferedInputStream(FileInputStream(file), 1 shl 16)).use { input ->
      check(input.readInt() == MAGIC && input.readInt() == PAGINATION_VERSION)
      val n = input.readInt()
      check(n in 1..1_000_000)
      val startLine = IntArray(n) { input.readInt() }
      val firstAyah = IntArray(n) { input.readInt() }
      val inside = BooleanArray(n) { input.readBoolean() }
      Pages(startLine, firstAyah, inside)
    }

  companion object {
    const val KEEP = 4
    private const val MAGIC = 0x54484D50 // "THMP"
  }
}
