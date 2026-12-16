package app.taha.quran.mushaf

import android.content.Context
import android.graphics.Typeface
import android.util.JsonReader
import androidx.core.content.res.ResourcesCompat
import app.taha.quran.R
import java.io.InputStreamReader

/**
 * The Complex's Hafs 3.0 text from `assets/mushaf/hafs-v30.json` (built by scripts/build-quran.js,
 * data-model.md «Mushaf text asset»), loaded once. Strings are used exactly as stored; nothing here
 * changes a character (contracts/native-mushaf.md «Rules»).
 */
class MushafText private constructor(
  val surahs: List<Surah>,
  /** SHA-256 of the serialized surahs, as written by the build (part of the cache key). */
  val textSha256: String,
  val typeface: Typeface,
) {
  class Surah(
    val title: String,
    /** Null for Al-Fatiha (its basmala is ayah 1) and At-Tawbah. */
    val basmala: String?,
    /** The ayahs joined by one space. */
    val body: String,
    /** Offset in [body] where each ayah starts. */
    val ayahStarts: IntArray,
    /** Global index (0–6235) of this surah's first ayah. */
    val firstAyah: Int,
  ) {
    val ayahCount: Int get() = ayahStarts.size
  }

  companion object {
    const val ASSET = "mushaf/hafs-v30.json"

    /** `res/font/kfgqpc_hafs_v30.ttf` (scripts/fetch-fonts.sh pins the same SHA-256). */
    const val FONT_SHA256 = "c9dd7e71a454565b13d89e5e6f2663a918acb0a20a23eea31eccb32a3aeec47a"

    @Volatile private var loaded: MushafText? = null

    fun get(context: Context): MushafText =
      loaded ?: synchronized(this) { loaded ?: load(context.applicationContext).also { loaded = it } }

    private fun load(context: Context): MushafText {
      val typeface = ResourcesCompat.getFont(context, R.font.kfgqpc_hafs_v30)
        ?: error("KFGQPC Hafs font missing")
      var textSha = ""
      val surahs = ArrayList<Surah>(114)
      JsonReader(InputStreamReader(context.assets.open(ASSET), Charsets.UTF_8).buffered(1 shl 16))
        .use { r ->
          r.beginObject()
          while (r.hasNext()) {
            when (r.nextName()) {
              "textSha256" -> textSha = r.nextString()
              "surahs" -> {
                r.beginArray()
                var global = 0
                while (r.hasNext()) {
                  val s = readSurah(r, global)
                  surahs += s
                  global += s.ayahCount
                }
                r.endArray()
              }
              else -> r.skipValue()
            }
          }
          r.endObject()
        }
      check(surahs.size == 114 && surahs.sumOf { it.ayahCount } == TOTAL_AYAHS) {
        "Unexpected mushaf text"
      }
      return MushafText(surahs, textSha, typeface)
    }

    private fun readSurah(r: JsonReader, firstAyah: Int): Surah {
      var title = ""
      var basmala: String? = null
      val ayahs = ArrayList<String>()
      r.beginObject()
      while (r.hasNext()) {
        when (r.nextName()) {
          "title" -> title = r.nextString()
          "basmala" ->
            if (r.peek() == android.util.JsonToken.NULL) r.nextNull() else basmala = r.nextString()
          "ayahs" -> {
            r.beginArray()
            while (r.hasNext()) ayahs += r.nextString()
            r.endArray()
          }
          else -> r.skipValue()
        }
      }
      r.endObject()
      val starts = IntArray(ayahs.size)
      val body = StringBuilder(ayahs.sumOf { it.length + 1 })
      ayahs.forEachIndexed { i, a ->
        if (i > 0) body.append(' ')
        starts[i] = body.length
        body.append(a)
      }
      return Surah(title, basmala, body.toString(), starts, firstAyah)
    }
  }
}
