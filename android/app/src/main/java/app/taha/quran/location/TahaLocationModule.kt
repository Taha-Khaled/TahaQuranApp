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
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import java.util.concurrent.atomic.AtomicBoolean

/**
 * One position for first run (contracts/native-location.md, research R1). Uses Android's own
 * LocationManager, so no Google Play services. Never asks for permission (JS does), never keeps
 * listening after the promise settles, never runs in the background.
 */
class TahaLocationModule(reactContext: ReactApplicationContext) :
  NativeTahaLocationSpec(reactContext) {

  private val locationManager: LocationManager? =
    reactContext.getSystemService(Context.LOCATION_SERVICE) as LocationManager?

  private val mainHandler = Handler(Looper.getMainLooper())

  override fun isLocationEnabled(): Boolean {
    val lm = locationManager ?: return false
    return LocationManagerCompat.isLocationEnabled(lm)
  }

  override fun getCurrentPosition(timeoutMs: Double, promise: Promise) {
    val lm = locationManager
    if (lm == null || !LocationManagerCompat.isLocationEnabled(lm)) {
      promise.reject(UNAVAILABLE, "Location is off")
      return
    }
    val providers = usableProviders(lm)
    if (providers.isEmpty()) {
      promise.reject(UNAVAILABLE, "No usable location provider")
      return
    }

    // A recent fix is good enough for prayer times and answers at once.
    recentFix(lm, providers)?.let {
      promise.resolve(toMap(it))
      return
    }

    val settled = AtomicBoolean(false)
    val cancel = CancellationSignal()
    val timeout = Runnable {
      if (settled.compareAndSet(false, true)) {
        cancel.cancel()
        promise.reject(TIMEOUT, "No position within ${timeoutMs.toLong()} ms")
      }
    }
    mainHandler.postDelayed(timeout, timeoutMs.toLong())

    try {
      requestOnce(lm, providers.first(), cancel) { location ->
        if (settled.compareAndSet(false, true)) {
          mainHandler.removeCallbacks(timeout)
          if (location != null) {
            promise.resolve(toMap(location))
          } else {
            promise.reject(UNAVAILABLE, "No position from ${providers.first()}")
          }
        }
      }
    } catch (e: SecurityException) {
      if (settled.compareAndSet(false, true)) {
        mainHandler.removeCallbacks(timeout)
        cancel.cancel()
        promise.reject(UNAVAILABLE, "No location permission", e)
      }
    } catch (e: IllegalArgumentException) {
      if (settled.compareAndSet(false, true)) {
        mainHandler.removeCallbacks(timeout)
        cancel.cancel()
        promise.reject(UNAVAILABLE, "Provider not available", e)
      }
    }
  }

  private fun hasPermission(permission: String): Boolean =
    ContextCompat.checkSelfPermission(reactApplicationContext, permission) ==
      PackageManager.PERMISSION_GRANTED

  /** Order: fused (Android 12+), network, then gps (only with the fine permission). */
  private fun usableProviders(lm: LocationManager): List<String> {
    val fine = hasPermission(Manifest.permission.ACCESS_FINE_LOCATION)
    val coarse = hasPermission(Manifest.permission.ACCESS_COARSE_LOCATION)
    if (!fine && !coarse) return emptyList()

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

  @SuppressLint("MissingPermission") // checked in usableProviders
  private fun recentFix(lm: LocationManager, providers: List<String>): Location? {
    val now = SystemClock.elapsedRealtimeNanos()
    return providers
      .mapNotNull {
        try {
          lm.getLastKnownLocation(it)
        } catch (e: SecurityException) {
          null
        }
      }
      .filter { now - it.elapsedRealtimeNanos < MAX_FIX_AGE_NANOS }
      .maxByOrNull { it.elapsedRealtimeNanos }
  }

  @SuppressLint("MissingPermission") // checked in usableProviders
  private fun requestOnce(
    lm: LocationManager,
    provider: String,
    cancel: CancellationSignal,
    onResult: (Location?) -> Unit,
  ) {
    LocationManagerCompat.getCurrentLocation(
      lm,
      provider,
      cancel,
      ContextCompat.getMainExecutor(reactApplicationContext),
    ) { location -> onResult(location) }
  }

  private fun toMap(location: Location) =
    Arguments.createMap().apply {
      putDouble("latitude", location.latitude)
      putDouble("longitude", location.longitude)
      putDouble("accuracy", if (location.hasAccuracy()) location.accuracy.toDouble() else -1.0)
    }

  override fun invalidate() {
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
