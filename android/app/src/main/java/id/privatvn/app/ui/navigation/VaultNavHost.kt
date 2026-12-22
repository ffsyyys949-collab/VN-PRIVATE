package id.privatvn.app.ui.navigation

import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import id.privatvn.app.data.HiddenAppDao
import id.privatvn.app.data.HiddenAppEntity
import id.privatvn.app.data.VaultPreferences
import id.privatvn.app.data.VaultPrefsState
import id.privatvn.app.security.AppHiderManager
import id.privatvn.app.security.PinCrypto
import id.privatvn.app.ui.screens.AddAppsScreen
import id.privatvn.app.ui.screens.HiddenAppsScreen
import id.privatvn.app.ui.screens.HomeScreen
import id.privatvn.app.ui.screens.PinMode
import id.privatvn.app.ui.screens.PinScreen
import id.privatvn.app.ui.screens.SettingsScreen
import id.privatvn.app.ui.screens.SplashScreen
import id.privatvn.app.ui.screens.SuccessScreen
import id.privatvn.app.ui.theme.WaterGlassBackground
import kotlinx.coroutines.launch

@Composable
fun VaultNavHost(
    prefs: VaultPrefsState,
    hiddenApps: List<HiddenAppEntity>,
    isLocked: Boolean,
    hiderManager: AppHiderManager,
    preferences: VaultPreferences,
    dao: HiddenAppDao,
    onUnlockSuccess: () -> Unit,
    onRequestBiometric: (() -> Unit, (String) -> Unit) -> Unit
) {
    val navController = rememberNavController()
    val scope = rememberCoroutineScope()
    var pendingPin by remember { mutableStateOf<String?>(null) }
    var successMessage by remember { mutableStateOf("Aplikasi berhasil dibuka.") }
    var successTarget by remember { mutableStateOf("home") }

    WaterGlassBackground {
        if (isLocked && prefs.hasPin) {
            PinScreen(
                mode = PinMode.UNLOCK,
                appName = prefs.appName,
                fingerprintEnabled = prefs.fingerprintEnabled,
                onBack = null,
                onSubmit = { candidate ->
                    val ok = PinCrypto.verifyPin(candidate, prefs.pinHash!!, prefs.pinSalt!!)
                    if (ok) onUnlockSuccess()
                    ok
                },
                onFingerprintClick = {
                    onRequestBiometric(onUnlockSuccess, {})
                }
            )
            return@WaterGlassBackground
        }

        NavHost(navController = navController, startDestination = "splash") {
            composable("splash") {
                SplashScreen(
                    appName = prefs.appName,
                    onFinished = {
                        // Pertama kali dibuka (belum ada PIN) langsung ke Beranda
                        val target = if (prefs.hasPin && prefs.autoLock) "unlock" else "home"
                        navController.navigate(target) {
                            popUpTo("splash") { inclusive = true }
                        }
                    }
                )
            }

            composable("unlock") {
                PinScreen(
                    mode = PinMode.UNLOCK,
                    appName = prefs.appName,
                    fingerprintEnabled = prefs.fingerprintEnabled,
                    onBack = null,
                    onSubmit = { candidate ->
                        val ok = PinCrypto.verifyPin(candidate, prefs.pinHash!!, prefs.pinSalt!!)
                        if (ok) {
                            navController.navigate("home") {
                                popUpTo("unlock") { inclusive = true }
                            }
                        }
                        ok
                    },
                    onFingerprintClick = {
                        onRequestBiometric(
                            {
                                navController.navigate("home") {
                                    popUpTo("unlock") { inclusive = true }
                                }
                            },
                            {}
                        )
                    }
                )
            }

            composable("home") {
                HomeScreen(
                    appName = prefs.appName,
                    hiddenCount = hiddenApps.size,
                    hasPin = prefs.hasPin,
                    transparency = prefs.transparency,
                    onHiddenApps = { navController.navigate("hidden") },
                    onAddApps = { navController.navigate("add") },
                    onSettings = { navController.navigate("settings") }
                )
            }

            composable("hidden") {
                HiddenAppsScreen(
                    hiddenApps = hiddenApps,
                    transparency = prefs.transparency,
                    onBack = { navController.popBackStack() },
                    onAddClick = { navController.navigate("add") },
                    onLaunch = { app ->
                        val launched = hiderManager.launchFromVault(app.packageName)
                        successMessage = if (launched) {
                            "Aplikasi ${app.appName} berhasil dibuka."
                        } else {
                            "Aplikasi ${app.appName} tidak dapat dibuka."
                        }
                        successTarget = "hidden"
                        navController.navigate("success")
                    },
                    onUnhide = { app ->
                        hiderManager.unhideApplication(app.packageName)
                        scope.launch { dao.deleteByPackage(app.packageName) }
                    },
                    onOpenAll = {
                        hiddenApps.forEach { hiderManager.unhideApplication(it.packageName) }
                        scope.launch { dao.deleteAll() }
                        successMessage = "Semua aplikasi berhasil dibuka."
                        successTarget = "home"
                        navController.navigate("success")
                    }
                )
            }

            composable("add") {
                AddAppsScreen(
                    alreadyHidden = hiddenApps.map { it.packageName }.toSet(),
                    transparency = prefs.transparency,
                    onBack = { navController.popBackStack() },
                    onAddSelected = { selected ->
                        scope.launch {
                            selected.forEach {
                                hiderManager.hideApplication(it.packageName, prefs.deviceOwnerMode)
                            }
                            dao.insertAll(selected.map {
                                HiddenAppEntity(it.packageName, it.appName)
                            })
                            successMessage = "${selected.size} aplikasi ditambahkan ke brankas."
                            successTarget = "hidden"
                            navController.navigate("success") {
                                popUpTo("home")
                            }
                        }
                    }
                )
            }

            composable("settings") {
                SettingsScreen(
                    prefs = prefs,
                    onBack = { navController.popBackStack() },
                    onCreatePin = { navController.navigate("pin_create") },
                    onChangePin = { navController.navigate("pin_change_verify") },
                    onDeletePin = { navController.navigate("pin_delete_verify") },
                    onFingerprintChange = { scope.launch { preferences.setFingerprintEnabled(it) } },
                    onAutoLockChange = { scope.launch { preferences.setAutoLock(it) } },
                    onTimeoutChange = { scope.launch { preferences.setTimeout(it) } },
                    onTransparencyChange = { scope.launch { preferences.setTransparency(it) } },
                    onHideIconChange = {
                        hiderManager.setLauncherIconHidden(it)
                        scope.launch { preferences.setHideIcon(it) }
                    },
                    onAppNameChange = { scope.launch { preferences.setAppName(it) } },
                    onDeviceOwnerChange = { scope.launch { preferences.setDeviceOwnerMode(it) } }
                )
            }

            composable("pin_create") {
                PinScreen(
                    mode = PinMode.CREATE,
                    appName = prefs.appName,
                    fingerprintEnabled = false,
                    onBack = { navController.popBackStack() },
                    onSubmit = { pin ->
                        pendingPin = pin
                        navController.navigate("pin_confirm")
                        true
                    },
                    onFingerprintClick = {}
                )
            }

            composable("pin_confirm") {
                PinScreen(
                    mode = PinMode.CONFIRM,
                    appName = prefs.appName,
                    fingerprintEnabled = false,
                    onBack = { navController.popBackStack() },
                    onSubmit = { confirmPin ->
                        if (confirmPin == pendingPin) {
                            val salt = PinCrypto.generateSaltHex()
                            val hash = PinCrypto.hashPin(confirmPin, salt)
                            scope.launch { preferences.savePinHash(hash, salt) }
                            pendingPin = null
                            successMessage = "PIN berhasil diaktifkan."
                            successTarget = "settings"
                            navController.navigate("success") { popUpTo("settings") }
                            true
                        } else {
                            false
                        }
                    },
                    onFingerprintClick = {}
                )
            }

            composable("pin_change_verify") {
                PinScreen(
                    mode = PinMode.VERIFY_OLD,
                    appName = prefs.appName,
                    fingerprintEnabled = false,
                    onBack = { navController.popBackStack() },
                    onSubmit = { candidate ->
                        val ok = PinCrypto.verifyPin(candidate, prefs.pinHash!!, prefs.pinSalt!!)
                        if (ok) navController.navigate("pin_create")
                        ok
                    },
                    onFingerprintClick = {}
                )
            }

            composable("pin_delete_verify") {
                PinScreen(
                    mode = PinMode.DELETE,
                    appName = prefs.appName,
                    fingerprintEnabled = false,
                    onBack = { navController.popBackStack() },
                    onSubmit = { candidate ->
                        val ok = PinCrypto.verifyPin(candidate, prefs.pinHash!!, prefs.pinSalt!!)
                        if (ok) {
                            scope.launch { preferences.clearPin() }
                            successMessage = "PIN berhasil dihapus."
                            successTarget = "home"
                            navController.navigate("success") { popUpTo("settings") }
                        }
                        ok
                    },
                    onFingerprintClick = {}
                )
            }

            composable("success") {
                SuccessScreen(
                    message = successMessage,
                    onOk = {
                        navController.navigate(successTarget) {
                            popUpTo("home") { inclusive = false }
                        }
                    }
                )
            }
        }
    }
}
