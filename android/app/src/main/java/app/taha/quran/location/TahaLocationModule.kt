package app.taha.quran.location

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.location.Location
import android.location.LocationManager
import android.os.Build
import android.os.CancellationSignal
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import androidx.core.content.ContextCompat
import androidx.core.location.LocationManagerCompat
import app.taha.quran.specs.NativeTahaLocationSpec
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext

/**
 * One position for first run (contracts/native-location.md, research R1). Uses Android's own
 * LocationManager, so no Google Play services. Never asks for permission (JS does), never keeps
 * listening after the promise settles, never runs in the background.
 *
 * Every request settles exactly once: with a position, UNAVAILABLE (no provider gave one) or
 * TIMEOUT (here after timeoutMs, or when JS calls cancelCurrentPosition from its own timer).
 * All state is touched on the main thread only.
 */
class TahaLocationModule(reactContext: ReactApplicationContext) :
  NativeTahaLocationSpec(reactContext) {

  private val locationManager: LocationManager? =
    reactContext.getSystemService(Context.LOCATION_SERVICE) as LocationManager?

  private val mainHandler = Handler(Looper.getMainLooper())

  /** The request in progress, if any. Main thread only. */
  private var current: Request? = null

  private inner class Request(val promise: Promise) {
    var settled = false
    var signal: CancellationSignal? = null
    val timeout = Runnable { finish { promise.reject(TIMEOUT, "No position in time") } }

    fun finish(action: () -> Unit) {
      if (settled) return
      settled = true
      mainHandler.removeCallbacks(timeout)
      signal?.cancel()
      signal = null
      if (current === this) current = null
      action()
    }
  }

  override fun isLocationEnabled(): Boolean {
    val lm = locationManager ?: return false
    return LocationManagerCompat.isLocationEnabled(lm)
  }

  override fun getCurrentPosition(timeoutMs: Double, promise: Promise) {
    mainHandler.post { start(timeoutMs.toLong(), promise) }
  }

  override fun cancelCurrentPosition() {
    mainHandler.post {
      current?.let { request -> request.finish { request.promise.reject(TIMEOUT, "Cancelled") } }
    }
  }

  private fun start(timeoutMs: Long, promise: Promise) {
    // A new request replaces an old one; the old one must still settle.
    current?.let { old -> old.finish { old.promise.reject(TIMEOUT, "Replaced") } }

    val request = Request(promise)
    current = request
    try {
      val lm = locationManager
      if (lm == null || !LocationManagerCompat.isLocationEnabled(lm)) {
        request.finish { promise.reject(UNAVAILABLE, "Location is off") }
        return
      }
      val providers = usableProviders(lm)
      if (providers.isEmpty()) {
        request.finish { promise.reject(UNAVAILABLE, "No usable location provider") }
        return
      }
      // A recent fix is good enough for prayer times and answers at once.
      recentFix(lm)?.let { fix ->
        request.finish { promise.resolve(toMap(fix)) }
        return
      }
      mainHandler.postDelayed(request.timeout, timeoutMs)
      tryProvider(lm, providers, 0, request)
    } catch (e: Exception) {
      request.finish { promise.reject(UNAVAILABLE, e.message ?: "Location failed", e) }
    }
  }

  /** Asks each provider in turn; a provider that gives no fix hands over to the next one. */
  @SuppressLint("MissingPermission") // checked in usableProviders
  private fun tryProvider(lm: LocationManager, providers: List<String>, index: Int, request: Request) {
    if (request.settled) return
    if (index >= providers.size) {
      request.finish { request.promise.reject(UNAVAILABLE, "No provider gave a position") }
      return
    }
    val signal = CancellationSignal()
    request.signal = signal
    try {
      LocationManagerCompat.getCurrentLocation(
        lm,
        providers[index],
        signal,
        ContextCompat.getMainExecutor(reactApplicationContext),
      ) { location ->
        if (request.settled) return@getCurrentLocation
        if (location != null) {
          request.finish { request.promise.resolve(toMap(location)) }
        } else {
          tryProvider(lm, providers, index + 1, request)
        }
      }
    } catch (e: SecurityException) {
      tryProvider(lm, providers, index + 1, request)
    } catch (e: IllegalArgumentException) {
      tryProvider(lm, providers, index + 1, request)
    }
  }

  private fun hasPermission(permission: String): Boolean =
    ContextCompat.checkSelfPermission(reactApplicationContext, permission) ==
      PackageManager.PERMISSION_GRANTED

  private fun hasAnyPermission() =
    hasPermission(Manifest.permission.ACCESS_FINE_LOCATION) ||
      hasPermission(Manifest.permission.ACCESS_COARSE_LOCATION)

  /**
   * Order: fused (Android 12+, works with approximate location), network, then gps. GPS needs the
   * precise permission, so with approximate location only it is never used.
   */
  private fun usableProviders(lm: LocationManager): List<String> {
    if (!hasAnyPermission()) return emptyList()
    val fine = hasPermission(Manifest.permission.ACCESS_FINE_LOCATION)

    val all = lm.allProviders
    fun enabled(p: String) = all.contains(p) && safeIsEnabled(lm, p)

    val result = mutableListOf<String>()
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && enabled(LocationManager.FUSED_PROVIDER)) {
      result.add(LocationManager.FUSED_PROVIDER)
    }
    if (enabled(LocationManager.NETWORK_PROVIDER)) {
      result.add(LocationManager.NETWORK_PROVIDER)
    }
    if (fine && enabled(LocationManager.GPS_PROVIDER)) {
      result.add(LocationManager.GPS_PROVIDER)
    }
    return result
  }

  private fun safeIsEnabled(lm: LocationManager, provider: String): Boolean =
    try {
      lm.isProviderEnabled(provider)
    } catch (e: Exception) {
      false
    }

  /** The newest last-known fix younger than 10 minutes from any provider, passive included. */
  @SuppressLint("MissingPermission") // checked by hasAnyPermission
  private fun recentFix(lm: LocationManager): Location? {
    if (!hasAnyPermission()) return null
    val now = SystemClock.elapsedRealtimeNanos()
    return lm.allProviders
      .mapNotNull {
        try {
          lm.getLastKnownLocation(it)
        } catch (e: Exception) {
          null
        }
      }
      .filter { now - it.elapsedRealtimeNanos < MAX_FIX_AGE_NANOS }
      .maxByOrNull { it.elapsedRealtimeNanos }
  }

  private fun toMap(location: Location) =
    Arguments.createMap().apply {
      putDouble("latitude", location.latitude)
      putDouble("longitude", location.longitude)
      putDouble("accuracy", if (location.hasAccuracy()) location.accuracy.toDouble() else -1.0)
    }

  override fun invalidate() {
    current?.let { request -> request.finish { request.promise.reject(TIMEOUT, "Module closed") } }
    mainHandler.removeCallbacksAndMessages(null)
    super.invalidate()
  }

  companion object {
    const val NAME = "TahaLocation"
    private const val UNAVAILABLE = "UNAVAILABLE"
    private const val TIMEOUT = "TIMEOUT"
    private const val MAX_FIX_AGE_NANOS = 10L * 60 * 1_000_000_000
  }
}
