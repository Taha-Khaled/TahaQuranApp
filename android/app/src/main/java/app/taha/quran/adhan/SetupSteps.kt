package app.taha.quran.adhan

import android.app.Activity
import android.app.NotificationManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.PowerManager
import android.provider.Settings
import androidx.core.app.NotificationManagerCompat

/** The adhan setup steps of S22 and S12: their state and the phone page for each (research R8). */
object SetupSteps {
  /** Known autostart pages, by brand (S12 step 4). Listed in the manifest's <queries>. */
  private val AUTOSTART =
    listOf(
      ComponentName(
        "com.miui.securitycenter",
        "com.miui.permcenter.autostart.AutoStartManagementActivity",
      ),
      ComponentName(
        "com.coloros.safecenter",
        "com.coloros.safecenter.permission.startup.StartupAppListActivity",
      ),
      ComponentName(
        "com.coloros.safecenter",
        "com.coloros.safecenter.startupapp.StartupAppListActivity",
      ),
      ComponentName("com.oppo.safe", "com.oppo.safe.permission.startup.StartupAppListActivity"),
      ComponentName(
        "com.vivo.permissionmanager",
        "com.vivo.permissionmanager.activity.BgStartUpManagerActivity",
      ),
      ComponentName("com.iqoo.secure", "com.iqoo.secure.ui.phoneoptimize.AddWhiteListActivity"),
      ComponentName(
        "com.huawei.systemmanager",
        "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity",
      ),
      ComponentName(
        "com.huawei.systemmanager",
        "com.huawei.systemmanager.optimize.process.ProtectActivity",
      ),
      ComponentName(
        "com.hihonor.systemmanager",
        "com.hihonor.systemmanager.startupmgr.ui.StartupNormalAppListActivity",
      ),
      ComponentName(
        "com.oneplus.security",
        "com.oneplus.security.chainlaunch.view.ChainLaunchAppListActivity",
      ),
      ComponentName("com.asus.mobilemanager", "com.asus.mobilemanager.entry.FunctionActivity"),
      ComponentName("com.letv.android.letvsafe", "com.letv.android.letvsafe.AutobootManageActivity"),
    )

  fun notifications(context: Context): Boolean =
    NotificationManagerCompat.from(context).areNotificationsEnabled()

  fun exactAlarms(context: Context): Boolean = AdhanScheduler.canExact(context)

  fun fullScreen(context: Context): Boolean {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.UPSIDE_DOWN_CAKE) return true
    val manager = context.getSystemService(NotificationManager::class.java) ?: return false
    return manager.canUseFullScreenIntent()
  }

  fun battery(context: Context): Boolean {
    val power = context.getSystemService(PowerManager::class.java) ?: return false
    return power.isIgnoringBatteryOptimizations(context.packageName)
  }

  private fun autostartIntent(context: Context): Intent? =
    AUTOSTART.asSequence()
      .map { Intent().setComponent(it) }
      .firstOrNull { intent ->
        try {
          context.packageManager.resolveActivity(intent, PackageManager.MATCH_DEFAULT_ONLY) != null
        } catch (e: Exception) {
          false
        }
      }

  fun autostartAvailable(context: Context): Boolean = autostartIntent(context) != null

  private fun appDetails(context: Context): Intent =
    Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:${context.packageName}"))

  private fun intentFor(context: Context, step: String): Intent? =
    when (step) {
      "notifications" ->
        Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
          .putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
      "exactAlarms" ->
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
          Intent(
            Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
            Uri.parse("package:${context.packageName}"),
          )
        } else {
          appDetails(context)
        }
      "fullScreen" ->
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
          Intent(
            Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT,
            Uri.parse("package:${context.packageName}"),
          )
        } else {
          appDetails(context)
        }
      // The app's page holds «البطارية» › «بدون قيود»; the direct dialog needs a permission Play
      // restricts (research R8).
      "battery" -> appDetails(context)
      "autostart" -> autostartIntent(context)
      else -> null
    }

  /** Opens the phone's page for a step; falls back to the app's details page. Never throws. */
  fun open(context: Context, activity: Activity?, step: String) {
    val launcher: Context = activity ?: context
    val intent = intentFor(context, step) ?: appDetails(context)
    if (activity == null) intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    try {
      launcher.startActivity(intent)
    } catch (e: Exception) {
      try {
        launcher.startActivity(
          appDetails(context).apply {
            if (activity == null) addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
          },
        )
      } catch (ignored: Exception) {
        // Nothing to open on this phone.
      }
    }
  }
}
