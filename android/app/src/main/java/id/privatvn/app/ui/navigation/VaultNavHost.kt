package id.privatvn.app.ui.navigation

import androidx.activity.compose.BackHandler
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import id.privatvn.app.data.HiddenAppRecord
import id.privatvn.app.data.VaultState
import id.privatvn.app.data.VaultStore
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
import id.privatvn.app.ui.theme.ObsidianBackdrop
import kotlinx.coroutines.launch

private sealed interface VaultRoute {
    data object Splash : VaultRoute
    data object Unlock : VaultRoute
    data object Home : VaultRoute
    data object Hidden : VaultRoute
    data object Add : VaultRoute
    data object Settings : VaultRoute
    data object PinCreate : VaultRoute
    data object PinConfirm : VaultRoute
    data object PinChangeVerify : VaultRoute
    data object PinDeleteVerify : VaultRoute
    data class Success(val message: String, val nextRoute: VaultRoute) : VaultRoute
}

@Composable
fun VaultApp(
    state: VaultState,
    isLocked: Boolean,
    hiderManager: AppHiderManager,
    store: VaultStore,
    onUnlockSuccess: () -> Unit,
    onLockNow: () -> Unit,
    onRequestBiometric: (() -> Unit, (String) -> Unit) -> Unit
) {
    val scope = rememberCoroutineScope()
    val latestState by rememberUpdatedState(state)
    var route by remember { mutableStateOf<VaultRoute>(VaultRoute.Splash) }
    var pendingPin by remember { mutableStateOf<String?>(null) }

    // Hardware/gesture back button handling
    BackHandler(enabled = route !is VaultRoute.Splash && route !is VaultRoute.Home && route !is VaultRoute.Unlock && !(isLocked && state.hasPin)) {
        route = when (val activeRoute = route) {
            is VaultRoute.PinCreate,
            is VaultRoute.PinConfirm,
            is VaultRoute.PinChangeVerify,
            is VaultRoute.PinDeleteVerify -> {
                pendingPin = null
                VaultRoute.Settings
            }
            is VaultRoute.Success -> activeRoute.nextRoute
            else -> VaultRoute.Home
        }
    }

    ObsidianBackdrop(variant = state.themeVariant) {
        // Lock overlay whenever returning from background with active PIN
        if (isLocked && state.hasPin) {
            PinScreen(
                mode = PinMode.UNLOCK,
                appName = state.appName,
                fingerprintEnabled = state.fingerprintEnabled,
                onBack = null,
                onSubmit = { candidate ->
                    val hash = latestState.pinHash
                    val salt = latestState.pinSalt
                    val ok = hash != null && salt != null && PinCrypto.verifyPin(candidate, hash, salt)
                    if (ok) onUnlockSuccess()
                    ok
                },
                onFingerprintClick = {
                    onRequestBiometric(onUnlockSuccess, {})
                }
            )
            return@ObsidianBackdrop
        }

        when (val current = route) {
            is VaultRoute.Splash -> {
                SplashScreen(
                    appName = state.appName,
                    onFinished = {
                        // ALUR WAJIB: Pertama dibuka (belum ada PIN) langsung masuk Beranda!
                        route = if (latestState.hasPin && latestState.autoLock) {
                            VaultRoute.Unlock
                        } else {
                            VaultRoute.Home
                        }
                    }
                )
            }

            is VaultRoute.Unlock -> {
                PinScreen(
                    mode = PinMode.UNLOCK,
                    appName = state.appName,
                    fingerprintEnabled = state.fingerprintEnabled,
                    onBack = null,
                    onSubmit = { candidate ->
                        val hash = latestState.pinHash
                        val salt = latestState.pinSalt
                        val ok = hash != null && salt != null && PinCrypto.verifyPin(candidate, hash, salt)
                        if (ok) route = VaultRoute.Home
                        ok
                    },
                    onFingerprintClick = {
                        onRequestBiometric({ route = VaultRoute.Home }, {})
                    }
                )
            }

            is VaultRoute.Home -> {
                HomeScreen(
                    appName = state.appName,
                    hiddenCount = state.hiddenApps.size,
                    hasPin = state.hasPin,
                    transparency = state.transparency,
                    deviceOwnerMode = state.deviceOwnerMode,
                    onHiddenApps = { route = VaultRoute.Hidden },
                    onAddApps = { route = VaultRoute.Add },
                    onSettings = { route = VaultRoute.Settings },
                    onLockNow = if (state.hasPin) onLockNow else null
                )
            }

            is VaultRoute.Hidden -> {
                HiddenAppsScreen(
                    hiddenApps = state.hiddenApps,
                    transparency = state.transparency,
                    onBack = { route = VaultRoute.Home },
                    onAddClick = { route = VaultRoute.Add },
                    onLaunch = { app ->
                        val launched = hiderManager.launchFromVault(app.packageName)
                        val msg = if (launched) {
                            "Aplikasi ${app.appName} berhasil dibuka."
                        } else {
                            "Aplikasi ${app.appName} tidak dapat dibuka."
                        }
                        route = VaultRoute.Success(msg, VaultRoute.Hidden)
                    },
                    onUnhide = { app ->
                        hiderManager.unhideApplication(app.packageName)
                        scope.launch { store.removeHiddenApp(app.packageName) }
                    },
                    onOpenAll = {
                        state.hiddenApps.forEach { hiderManager.unhideApplication(it.packageName) }
                        scope.launch { store.clearHiddenApps() }
                        route = VaultRoute.Success("Semua aplikasi berhasil dibuka.", VaultRoute.Home)
                    }
                )
            }

            is VaultRoute.Add -> {
                AddAppsScreen(
                    alreadyHidden = state.hiddenApps.map { it.packageName }.toSet(),
                    transparency = state.transparency,
                    onBack = { route = VaultRoute.Home },
                    onAddSelected = { selected ->
                        scope.launch {
                            selected.forEach {
                                hiderManager.hideApplication(it.packageName, state.deviceOwnerMode)
                            }
                            store.addHiddenApps(
                                selected.map {
                                    HiddenAppRecord(
                                        packageName = it.packageName,
                                        appName = it.appName
                                    )
                                }
                            )
                            route = VaultRoute.Success(
                                "${selected.size} aplikasi berhasil ditambahkan.",
                                VaultRoute.Hidden
                            )
                        }
                    }
                )
            }

            is VaultRoute.Settings -> {
                SettingsScreen(
                    state = state,
                    onBack = { route = VaultRoute.Home },
                    onCreatePin = {
                        pendingPin = null
                        route = VaultRoute.PinCreate
                    },
                    onChangePin = {
                        pendingPin = null
                        route = VaultRoute.PinChangeVerify
                    },
                    onDeletePin = {
                        pendingPin = null
                        route = VaultRoute.PinDeleteVerify
                    },
                    onFingerprintChange = { scope.launch { store.setFingerprintEnabled(it) } },
                    onAutoLockChange = { scope.launch { store.setAutoLock(it) } },
                    onTimeoutChange = { scope.launch { store.setTimeout(it) } },
                    onThemeChange = { scope.launch { store.setThemeVariant(it) } },
                    onTransparencyChange = { scope.launch { store.setTransparency(it) } },
                    onHideIconChange = {
                        hiderManager.setLauncherIconHidden(it)
                        scope.launch { store.setHideIcon(it) }
                    },
                    onAppNameChange = { scope.launch { store.setAppName(it) } },
                    onDeviceOwnerChange = { scope.launch { store.setDeviceOwnerMode(it) } }
                )
            }

            is VaultRoute.PinCreate -> {
                PinScreen(
                    mode = PinMode.CREATE,
                    appName = state.appName,
                    fingerprintEnabled = false,
                    onBack = { route = VaultRoute.Settings },
                    onSubmit = { pin ->
                        pendingPin = pin
                        route = VaultRoute.PinConfirm
                        true
                    },
                    onFingerprintClick = {}
                )
            }

            is VaultRoute.PinConfirm -> {
                PinScreen(
                    mode = PinMode.CONFIRM,
                    appName = state.appName,
                    fingerprintEnabled = false,
                    onBack = {
                        pendingPin = null
                        route = VaultRoute.Settings
                    },
                    onSubmit = { confirmPin ->
                        if (confirmPin == pendingPin) {
                            val salt = PinCrypto.generateSaltHex()
                            val hash = PinCrypto.hashPin(confirmPin, salt)
                            scope.launch { store.savePinHash(hash, salt) }
                            pendingPin = null
                            route = VaultRoute.Success("PIN 5 digit berhasil diaktifkan.", VaultRoute.Settings)
                            true
                        } else {
                            false
                        }
                    },
                    onFingerprintClick = {}
                )
            }

            is VaultRoute.PinChangeVerify -> {
                PinScreen(
                    mode = PinMode.VERIFY_OLD,
                    appName = state.appName,
                    fingerprintEnabled = false,
                    onBack = { route = VaultRoute.Settings },
                    onSubmit = { candidate ->
                        val hash = latestState.pinHash
                        val salt = latestState.pinSalt
                        val ok = hash != null && salt != null && PinCrypto.verifyPin(candidate, hash, salt)
                        if (ok) route = VaultRoute.PinCreate
                        ok
                    },
                    onFingerprintClick = {}
                )
            }

            is VaultRoute.PinDeleteVerify -> {
                PinScreen(
                    mode = PinMode.DELETE,
                    appName = state.appName,
                    fingerprintEnabled = false,
                    onBack = { route = VaultRoute.Settings },
                    onSubmit = { candidate ->
                        val hash = latestState.pinHash
                        val salt = latestState.pinSalt
                        val ok = hash != null && salt != null && PinCrypto.verifyPin(candidate, hash, salt)
                        if (ok) {
                            scope.launch { store.clearPin() }
                            route = VaultRoute.Success("PIN berhasil dihapus.", VaultRoute.Home)
                        }
                        ok
                    },
                    onFingerprintClick = {}
                )
            }

            is VaultRoute.Success -> {
                SuccessScreen(
                    message = current.message,
                    onOk = { route = current.nextRoute }
                )
            }
        }
    }
}
