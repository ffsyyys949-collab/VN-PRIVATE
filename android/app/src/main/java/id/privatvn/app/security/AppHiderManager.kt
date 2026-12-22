package id.privatvn.app.security

import android.app.admin.DevicePolicyManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager

sealed interface HideResult {
    data object HiddenViaDeviceOwner : HideResult
    data object SavedInVaultNormalMode : HideResult
    data class Error(val message: String) : HideResult
}

class AppHiderManager(private val context: Context) {

    private val dpm: DevicePolicyManager =
        context.getSystemService(Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager

    private val adminComponent: ComponentName =
        PrivatDeviceAdminReceiver.componentName(context)

    fun isDeviceOwnerActive(): Boolean =
        dpm.isDeviceOwnerApp(context.packageName)

    fun hideApplication(packageName: String, useDeviceOwner: Boolean): HideResult {
        if (useDeviceOwner && isDeviceOwnerActive()) {
            return try {
                val success = dpm.setApplicationHidden(adminComponent, packageName, true)
                if (success) HideResult.HiddenViaDeviceOwner
                else HideResult.Error("Sistem menolak menyembunyikan $packageName")
            } catch (e: SecurityException) {
                HideResult.Error(e.message ?: "Izin Device Owner tidak mencukupi")
            }
        }
        return HideResult.SavedInVaultNormalMode
    }

    fun unhideApplication(packageName: String): Boolean {
        if (isDeviceOwnerActive()) {
            return try {
                dpm.setApplicationHidden(adminComponent, packageName, false)
            } catch (_: SecurityException) {
                false
            }
        }
        return true
    }

    fun launchFromVault(packageName: String): Boolean {
        if (isDeviceOwnerActive()) {
            runCatching {
                dpm.setApplicationHidden(adminComponent, packageName, false)
            }
        }
        val launchIntent = context.packageManager.getLaunchIntentForPackage(packageName)
            ?: return false
        launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        return runCatching {
            context.startActivity(launchIntent)
            true
        }.getOrDefault(false)
    }

    fun setLauncherIconHidden(hidden: Boolean) {
        val alias = ComponentName(context, "id.privatvn.app.LauncherDefaultAlias")
        val newState = if (hidden) {
            PackageManager.COMPONENT_ENABLED_STATE_DISABLED
        } else {
            PackageManager.COMPONENT_ENABLED_STATE_ENABLED
        }
        context.packageManager.setComponentEnabledSetting(
            alias,
            newState,
            PackageManager.DONT_KILL_APP
        )
    }
}
