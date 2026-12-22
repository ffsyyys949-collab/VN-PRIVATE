package id.privatvn.app.security

import android.app.admin.DevicePolicyManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File

enum class HideMethod(val label: String) {
    DEVICE_OWNER("Tersembunyi Total (Device Owner)"),
    ROOT("Tersembunyi Total (Root)"),
    VAULT_ONLY("Tersimpan di Brankas")
}

sealed interface HideResult {
    data object HiddenViaDeviceOwner : HideResult
    data object HiddenViaRoot : HideResult
    data object SavedInVaultNeedsPrivilege : HideResult
    data class Error(val message: String) : HideResult
}

class AppHiderManager(private val context: Context) {

    private val dpm: DevicePolicyManager =
        context.getSystemService(Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager

    private val adminComponent: ComponentName =
        PrivatDeviceAdminReceiver.componentName(context)

    fun isDeviceOwnerActive(): Boolean =
        runCatching { dpm.isDeviceOwnerApp(context.packageName) }.getOrDefault(false)

    fun isRootBinaryPresent(): Boolean {
        val paths = arrayOf(
            "/system/bin/su",
            "/system/xbin/su",
            "/sbin/su",
            "/su/bin/su",
            "/system/sd/xbin/su"
        )
        return paths.any { File(it).exists() }
    }

    suspend fun hideApplication(
        packageName: String,
        allowRootFallback: Boolean = true
    ): HideResult = withContext(Dispatchers.IO) {
        // 1. Real system-level total hide via Android Device Owner
        if (isDeviceOwnerActive()) {
            return@withContext try {
                val ok = dpm.setApplicationHidden(adminComponent, packageName, true)
                if (ok) {
                    HideResult.HiddenViaDeviceOwner
                } else {
                    HideResult.Error("Sistem menolak menyembunyikan $packageName")
                }
            } catch (e: SecurityException) {
                HideResult.Error(e.message ?: "Izin Device Owner tidak mencukupi")
            }
        }

        // 2. Real system-level total hide via Root (only if device is actually rooted)
        if (allowRootFallback && isRootBinaryPresent()) {
            val disabled = runRootCommand("pm disable-user --user 0 $packageName")
            if (disabled) {
                return@withContext HideResult.HiddenViaRoot
            }
        }

        // 3. Honest fallback: saved inside PRIVAT VN vault; needs Device Owner/Root/ADB to erase from launcher
        HideResult.SavedInVaultNeedsPrivilege
    }

    suspend fun unhideApplication(packageName: String, method: String = ""): Boolean =
        withContext(Dispatchers.IO) {
            if (isDeviceOwnerActive()) {
                val ok = runCatching {
                    dpm.setApplicationHidden(adminComponent, packageName, false)
                }.getOrDefault(false)
                if (ok) return@withContext true
            }

            if (method == HideMethod.ROOT.name || isRootBinaryPresent()) {
                if (runRootCommand("pm enable $packageName")) {
                    return@withContext true
                }
            }

            true
        }

    suspend fun launchFromVault(packageName: String, method: String = ""): Boolean {
        // Ensure package is temporarily unhidden so Android can start its activity
        if (isDeviceOwnerActive() || method == HideMethod.DEVICE_OWNER.name || method == HideMethod.ROOT.name) {
            unhideApplication(packageName, method)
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

    fun buildAdbHideCommand(packageName: String): String =
        "adb shell pm disable-user --user 0 $packageName"

    fun buildAdbUnhideCommand(packageName: String): String =
        "adb shell pm enable $packageName"

    fun buildDeviceOwnerCommand(): String =
        "adb shell dpm set-device-owner ${context.packageName}/.security.PrivatDeviceAdminReceiver"

    private fun runRootCommand(cmd: String): Boolean = runCatching {
        val process = Runtime.getRuntime().exec(arrayOf("su", "-c", cmd))
        process.waitFor() == 0
    }.getOrDefault(false)
}
