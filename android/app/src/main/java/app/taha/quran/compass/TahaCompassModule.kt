package app.taha.quran.compass

import android.content.Context
import android.hardware.GeomagneticField
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.os.SystemClock
import app.taha.quran.specs.NativeTahaCompassSpec
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.UiThreadUtil

/**
 * Compass heading from true north (contracts/native-compass.md, research R5). Sensors are on only
 * between start and stop, which the qibla screen calls on focus and blur (FR-013). Uses the
 * rotation vector when the phone has one, else accelerometer + magnetometer. No permission, no
 * network. All state is touched on the main thread (sensor callbacks arrive there too).
 */
class TahaCompassModule(reactContext: ReactApplicationContext) :
  NativeTahaCompassSpec(reactContext), SensorEventListener {

  private val sensorManager =
    reactContext.getSystemService(Context.SENSOR_SERVICE) as SensorManager?
  private val rotationSensor = sensorManager?.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR)
  private val accelerometer = sensorManager?.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)
  private val magnetometer = sensorManager?.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD)

  private var running = false
  private var declination = 0f
  private var accuracy = SensorManager.SENSOR_STATUS_ACCURACY_MEDIUM
  private var lastEmit = 0L
  private val gravity = FloatArray(3)
  private val geomagnetic = FloatArray(3)
  private var hasGravity = false
  private var hasGeomagnetic = false
  private val rotation = FloatArray(9)
  private val orientation = FloatArray(3)

  override fun hasCompass(): Boolean =
    rotationSensor != null || (accelerometer != null && magnetometer != null)

  override fun start(latitude: Double, longitude: Double) {
    UiThreadUtil.runOnUiThread {
      declination =
        GeomagneticField(
            latitude.toFloat(),
            longitude.toFloat(),
            0f,
            System.currentTimeMillis(),
          )
          .declination
      if (running || !hasCompass()) return@runOnUiThread
      val manager = sensorManager ?: return@runOnUiThread
      running = true
      hasGravity = false
      hasGeomagnetic = false
      if (rotationSensor != null) {
        manager.registerListener(this, rotationSensor, SensorManager.SENSOR_DELAY_GAME)
        // Only for its accuracy reports (the figure-8 hint).
        magnetometer?.let { manager.registerListener(this, it, SensorManager.SENSOR_DELAY_UI) }
      } else {
        manager.registerListener(this, accelerometer, SensorManager.SENSOR_DELAY_GAME)
        manager.registerListener(this, magnetometer, SensorManager.SENSOR_DELAY_GAME)
      }
    }
  }

  override fun stop() {
    UiThreadUtil.runOnUiThread { stopNow() }
  }

  private fun stopNow() {
    if (!running) return
    running = false
    sensorManager?.unregisterListener(this)
  }

  override fun onSensorChanged(event: SensorEvent) {
    if (!running) return
    when (event.sensor.type) {
      Sensor.TYPE_ROTATION_VECTOR -> {
        SensorManager.getRotationMatrixFromVector(rotation, event.values)
        emitHeading()
      }
      Sensor.TYPE_ACCELEROMETER -> {
        lowPass(event.values, gravity, hasGravity)
        hasGravity = true
        if (rotationSensor == null) fromAccelerometerAndMagnetometer()
      }
      Sensor.TYPE_MAGNETIC_FIELD -> {
        if (rotationSensor == null) {
          lowPass(event.values, geomagnetic, hasGeomagnetic)
          hasGeomagnetic = true
          fromAccelerometerAndMagnetometer()
        }
      }
    }
  }

  private fun lowPass(input: FloatArray, output: FloatArray, primed: Boolean) {
    for (i in 0..2) {
      output[i] = if (primed) output[i] + 0.2f * (input[i] - output[i]) else input[i]
    }
  }

  private fun fromAccelerometerAndMagnetometer() {
    if (!hasGravity || !hasGeomagnetic) return
    if (SensorManager.getRotationMatrix(rotation, null, gravity, geomagnetic)) emitHeading()
  }

  /** At most one event per 50 ms (contracts/native-compass.md). */
  private fun emitHeading() {
    val now = SystemClock.elapsedRealtime()
    if (now - lastEmit < 50) return
    lastEmit = now
    SensorManager.getOrientation(rotation, orientation)
    val magnetic = Math.toDegrees(orientation[0].toDouble())
    val trueHeading = ((magnetic + declination) % 360 + 360) % 360
    emitOnHeading(
      Arguments.createMap().apply {
        putDouble("heading", trueHeading)
        putString("accuracy", accuracyName(accuracy))
      }
    )
  }

  override fun onAccuracyChanged(sensor: Sensor, value: Int) {
    if (sensor.type == Sensor.TYPE_MAGNETIC_FIELD) accuracy = value
  }

  private fun accuracyName(value: Int) =
    when (value) {
      SensorManager.SENSOR_STATUS_ACCURACY_HIGH -> "high"
      SensorManager.SENSOR_STATUS_ACCURACY_MEDIUM -> "medium"
      SensorManager.SENSOR_STATUS_ACCURACY_LOW -> "low"
      else -> "unreliable"
    }

  override fun invalidate() {
    UiThreadUtil.runOnUiThread { stopNow() }
    super.invalidate()
  }

  companion object {
    const val NAME = "TahaCompass"
  }
}
