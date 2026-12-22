import { KotlinProjectFile } from './kotlinProjectFiles';

export const KOTLIN_UI_FILES: KotlinProjectFile[] = [
  {
    path: "app/src/main/java/id/privatvn/app/ui/theme/GlassTheme.kt",
    group: "UI Jetpack Compose",
    description: "Tema hitam obsidian, glassmorphism, gelombang & gelembung",
    content: `package id.privatvn.app.ui.theme

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import id.privatvn.app.data.DarkThemeVariant
import kotlin.math.sin

object ObsidianColors {
    val PureBlack = Color(0xFF040406)
    val DeepCharcoal = Color(0xFF0D0F13)
    val GraphiteTop = Color(0xFF1A1C22)
    val MutedText = Color(0xFFA1A1AA)
    val GlassWhite = Color(0xFFFFFFFF)
    val WarningGlassBg = Color(0x38F59E0B)
    val WarningGlassBorder = Color(0x88FCD34D)
    val SuccessGlassBg = Color(0x2E10B981)
    val SuccessGlassBorder = Color(0x886EE7B7)
    val DangerText = Color(0xFFFCA5A5)
}

fun Modifier.darkGlassCard(
    transparency: Float = 0.80f,
    cornerRadius: Dp = 24.dp,
    borderAlpha: Float = 0.22f
): Modifier = this
    .clip(RoundedCornerShape(cornerRadius))
    .background(Color.White.copy(alpha = (transparency * 0.11f).coerceIn(0.04f, 0.18f)))
    .border(
        width = 1.dp,
        color = Color.White.copy(alpha = borderAlpha),
        shape = RoundedCornerShape(cornerRadius)
    )

@Composable
fun ObsidianBackdrop(
    variant: DarkThemeVariant = DarkThemeVariant.OBSIDIAN,
    content: @Composable BoxScope.() -> Unit
) {
    val gradientColors = when (variant) {
        DarkThemeVariant.OBSIDIAN -> listOf(Color(0xFF141519), Color(0xFF08090C), Color(0xFF020203))
        DarkThemeVariant.GRAPHITE -> listOf(Color(0xFF20222A), Color(0xFF111318), Color(0xFF07080A))
        DarkThemeVariant.CHARCOAL -> listOf(Color(0xFF151922), Color(0xFF0B0E14), Color(0xFF040507))
    }

    val transition = rememberInfiniteTransition(label = "obsidian")
    val wavePhase by transition.animateFloat(
        initialValue = 0f,
        targetValue = (Math.PI * 2).toFloat(),
        animationSpec = infiniteRepeatable(
            animation = tween(10000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "wave"
    )
    val bubbleRise by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(16000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "bubbles"
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(colors = gradientColors))
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height

            // Subtle faint silver ambient bubbles
            val bubbleSpecs = listOf(
                Triple(0.14f, 0.10f, 12f),
                Triple(0.32f, 0.48f, 7f),
                Triple(0.56f, 0.24f, 15f),
                Triple(0.74f, 0.68f, 9f),
                Triple(0.88f, 0.34f, 13f)
            )
            bubbleSpecs.forEach { (xRatio, offset, radius) ->
                val yNorm = (offset - bubbleRise + 1f) % 1f
                val cx = w * xRatio + sin(wavePhase + xRatio * 7f) * 12f
                val cy = h * yNorm
                drawCircle(
                    color = Color.White.copy(alpha = 0.06f),
                    radius = radius,
                    center = Offset(cx, cy)
                )
                drawCircle(
                    color = Color.White.copy(alpha = 0.14f),
                    radius = radius,
                    center = Offset(cx, cy),
                    style = Stroke(width = 1.1f)
                )
            }

            // Dark liquid waves at bottom
            val wave1 = Path().apply {
                moveTo(0f, h * 0.85f)
                var x = 0f
                while (x <= w) {
                    val y = h * 0.85f + sin((x / w) * Math.PI * 2 + wavePhase).toFloat() * 22f
                    lineTo(x, y)
                    x += 16f
                }
                lineTo(w, h)
                lineTo(0f, h)
                close()
            }
            drawPath(wave1, color = Color(0x18FFFFFF))
            drawPath(
                path = wave1,
                color = Color.White.copy(alpha = 0.12f),
                style = Stroke(width = 1.2f)
            )

            val wave2 = Path().apply {
                moveTo(0f, h * 0.91f)
                var x = 0f
                while (x <= w) {
                    val y = h * 0.91f + sin((x / w) * Math.PI * 2 - wavePhase * 1.15f).toFloat() * 16f
                    lineTo(x, y)
                    x += 16f
                }
                lineTo(w, h)
                lineTo(0f, h)
                close()
            }
            drawPath(wave2, color = Color(0xAA000000))
        }
        content()
    }
}
`,
  },
  {
    path: "app/src/main/java/id/privatvn/app/ui/components/PadlockLogo.kt",
    group: "UI Jetpack Compose",
    description: "Logo gembok perisai 3D monokrom + cincin orbit",
    content: `package id.privatvn.app.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

@Composable
fun PadlockShieldLogo(size: Dp = 118.dp, modifier: Modifier = Modifier) {
    Canvas(modifier = modifier.size(size)) {
        val w = this.size.width
        val h = this.size.height

        // Metallic silver orbital rings
        rotate(degrees = -22f, pivot = Offset(w / 2f, h * 0.54f)) {
            drawOval(
                color = Color.White.copy(alpha = 0.65f),
                topLeft = Offset(w * 0.04f, h * 0.39f),
                size = Size(w * 0.92f, h * 0.30f),
                style = Stroke(width = 2.6f)
            )
        }
        rotate(degrees = 20f, pivot = Offset(w / 2f, h * 0.54f)) {
            drawOval(
                color = Color(0x88A1A1AA),
                topLeft = Offset(w * 0.08f, h * 0.41f),
                size = Size(w * 0.84f, h * 0.27f),
                style = Stroke(width = 2.0f)
            )
        }

        // Smoked black crystal shield
        val shield = Path().apply {
            moveTo(w * 0.50f, h * 0.10f)
            lineTo(w * 0.80f, h * 0.23f)
            cubicTo(w * 0.80f, h * 0.56f, w * 0.68f, h * 0.76f, w * 0.50f, h * 0.90f)
            cubicTo(w * 0.32f, h * 0.76f, w * 0.20f, h * 0.56f, w * 0.20f, h * 0.23f)
            close()
        }
        drawPath(
            path = shield,
            brush = Brush.linearGradient(
                colors = listOf(Color(0x663F3F46), Color(0x8818181B), Color(0xBB09090B))
            )
        )
        drawPath(
            path = shield,
            color = Color.White.copy(alpha = 0.72f),
            style = Stroke(width = 2.8f)
        )

        // Padlock shackle
        drawArc(
            color = Color(0xFFE4E4E7),
            startAngle = 180f,
            sweepAngle = 180f,
            useCenter = false,
            topLeft = Offset(w * 0.38f, h * 0.29f),
            size = Size(w * 0.24f, h * 0.28f),
            style = Stroke(width = w * 0.055f, cap = StrokeCap.Round)
        )

        // Smoked glass lock body
        drawRoundRect(
            brush = Brush.verticalGradient(
                colors = listOf(Color(0xFFF4F4F5), Color(0xFF71717A))
            ),
            topLeft = Offset(w * 0.33f, h * 0.45f),
            size = Size(w * 0.34f, h * 0.26f),
            cornerRadius = CornerRadius(w * 0.075f, w * 0.075f)
        )

        drawCircle(
            color = Color(0xFF09090B),
            radius = w * 0.036f,
            center = Offset(w * 0.50f, h * 0.56f)
        )
    }
}
`,
  },
  {
    path: "app/src/main/java/id/privatvn/app/ui/navigation/VaultNavHost.kt",
    group: "UI Jetpack Compose",
    description: "Navigasi state-machine VaultApp termasuk rute Foto & Video",
    content: `package id.privatvn.app.ui.navigation

import androidx.activity.compose.BackHandler
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import id.privatvn.app.data.HiddenAppRecord
import id.privatvn.app.data.MediaVaultManager
import id.privatvn.app.data.VaultState
import id.privatvn.app.data.VaultStore
import id.privatvn.app.security.AppHiderManager
import id.privatvn.app.security.HideMethod
import id.privatvn.app.security.HideResult
import id.privatvn.app.security.PinCrypto
import id.privatvn.app.ui.screens.AddAppsScreen
import id.privatvn.app.ui.screens.HiddenAppsScreen
import id.privatvn.app.ui.screens.HomeScreen
import id.privatvn.app.ui.screens.MediaVaultScreen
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
    data object Media : VaultRoute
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
    mediaVault: MediaVaultManager,
    onUnlockSuccess: () -> Unit,
    onLockNow: () -> Unit,
    onRequestBiometric: (() -> Unit, (String) -> Unit) -> Unit
) {
    val scope = rememberCoroutineScope()
    val latestState by rememberUpdatedState(state)
    var route by remember { mutableStateOf<VaultRoute>(VaultRoute.Splash) }
    var pendingPin by remember { mutableStateOf<String?>(null) }

    val totalHideAvailable = hiderManager.isDeviceOwnerActive() || hiderManager.isRootBinaryPresent()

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
                    mediaCount = state.mediaItems.size,
                    hasPin = state.hasPin,
                    transparency = state.transparency,
                    totalHideActive = totalHideAvailable,
                    onHiddenApps = { route = VaultRoute.Hidden },
                    onMediaVault = { route = VaultRoute.Media },
                    onAddApps = { route = VaultRoute.Add },
                    onSettings = { route = VaultRoute.Settings },
                    onLockNow = if (state.hasPin) onLockNow else null
                )
            }

            is VaultRoute.Hidden -> {
                HiddenAppsScreen(
                    hiddenApps = state.hiddenApps,
                    transparency = state.transparency,
                    hiderManager = hiderManager,
                    onBack = { route = VaultRoute.Home },
                    onAddClick = { route = VaultRoute.Add },
                    onLaunch = { app ->
                        scope.launch {
                            val wasSystemHidden =
                                app.hideMethod == HideMethod.DEVICE_OWNER.name ||
                                    app.hideMethod == HideMethod.ROOT.name
                            val launched = hiderManager.launchFromVault(app.packageName, app.hideMethod)
                            if (launched && wasSystemHidden && latestState.autoRehideOnReturn) {
                                store.setPendingRehidePackage(app.packageName)
                            }
                            val msg = if (launched) {
                                if (wasSystemHidden && latestState.autoRehideOnReturn) {
                                    "Aplikasi \${app.appName} dibuka. Akan disembunyikan ulang otomatis saat kembali."
                                } else {
                                    "Aplikasi \${app.appName} berhasil dibuka."
                                }
                            } else {
                                "Aplikasi \${app.appName} tidak dapat dibuka."
                            }
                            route = VaultRoute.Success(msg, VaultRoute.Hidden)
                        }
                    },
                    onUnhide = { app ->
                        scope.launch {
                            hiderManager.unhideApplication(app.packageName, app.hideMethod)
                            store.removeHiddenApp(app.packageName)
                        }
                    },
                    onOpenAll = {
                        scope.launch {
                            state.hiddenApps.forEach {
                                hiderManager.unhideApplication(it.packageName, it.hideMethod)
                            }
                            store.clearHiddenApps()
                            route = VaultRoute.Success("Semua aplikasi berhasil dibuka & dikembalikan ke beranda.", VaultRoute.Home)
                        }
                    }
                )
            }

            is VaultRoute.Media -> {
                MediaVaultScreen(
                    mediaItems = state.mediaItems,
                    transparency = state.transparency,
                    mediaVault = mediaVault,
                    store = store,
                    onBack = { route = VaultRoute.Home }
                )
            }

            is VaultRoute.Add -> {
                AddAppsScreen(
                    alreadyHidden = state.hiddenApps.map { it.packageName }.toSet(),
                    transparency = state.transparency,
                    totalHideActive = totalHideAvailable,
                    onBack = { route = VaultRoute.Home },
                    onAddSelected = { selected ->
                        scope.launch {
                            var systemHiddenCount = 0
                            val records = mutableListOf<HiddenAppRecord>()
                            selected.forEach { app ->
                                val res = hiderManager.hideApplication(app.packageName, allowRootFallback = true)
                                val method = when (res) {
                                    is HideResult.HiddenViaDeviceOwner -> {
                                        systemHiddenCount++
                                        HideMethod.DEVICE_OWNER.name
                                    }
                                    is HideResult.HiddenViaRoot -> {
                                        systemHiddenCount++
                                        HideMethod.ROOT.name
                                    }
                                    else -> HideMethod.VAULT_ONLY.name
                                }
                                records.add(
                                    HiddenAppRecord(
                                        packageName = app.packageName,
                                        appName = app.appName,
                                        hideMethod = method
                                    )
                                )
                            }
                            store.addHiddenApps(records)
                            val msg = when {
                                systemHiddenCount == selected.size ->
                                    "\${selected.size} aplikasi disembunyikan total dari beranda perangkat."
                                systemHiddenCount > 0 ->
                                    "$systemHiddenCount dari \${selected.size} disembunyikan total. Sisanya tersimpan di brankas."
                                else ->
                                    "\${selected.size} aplikasi ditambahkan ke brankas. Aktifkan Device Owner / Root agar hilang total dari launcher."
                            }
                            route = VaultRoute.Success(msg, VaultRoute.Hidden)
                        }
                    }
                )
            }

            is VaultRoute.Settings -> {
                SettingsScreen(
                    state = state,
                    deviceOwnerActive = hiderManager.isDeviceOwnerActive(),
                    rootPresent = hiderManager.isRootBinaryPresent(),
                    deviceOwnerCommand = hiderManager.buildDeviceOwnerCommand(),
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
                    onAutoRehideChange = { scope.launch { store.setAutoRehideOnReturn(it) } }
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
`,
  },
  {
    path: "app/src/main/java/id/privatvn/app/ui/screens/PinScreen.kt",
    group: "UI Jetpack Compose",
    description: "Layar PIN 5 titik, keypad bulat gelap & sidik jari",
    content: `package id.privatvn.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Backspace
import androidx.compose.material.icons.filled.Fingerprint
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import id.privatvn.app.ui.components.PadlockShieldLogo
import id.privatvn.app.ui.theme.ObsidianColors

enum class PinMode(val title: String) {
    UNLOCK("Masukkan PIN"),
    CREATE("Buat PIN Baru"),
    CONFIRM("Konfirmasi PIN"),
    VERIFY_OLD("Verifikasi PIN Lama"),
    DELETE("Hapus PIN")
}

@Composable
fun PinScreen(
    mode: PinMode,
    appName: String,
    fingerprintEnabled: Boolean,
    onBack: (() -> Unit)?,
    onSubmit: (String) -> Boolean,
    onFingerprintClick: () -> Unit
) {
    var digits by remember(mode) { mutableStateOf("") }
    var errorText by remember(mode) { mutableStateOf<String?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(horizontal = 24.dp, vertical = 20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            if (onBack != null) {
                IconButton(
                    onClick = onBack,
                    modifier = Modifier
                        .size(44.dp)
                        .clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.08f))
                        .border(1.dp, Color.White.copy(alpha = 0.22f), CircleShape)
                ) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Kembali", tint = Color.White)
                }
            } else {
                Spacer(Modifier.size(44.dp))
            }
            Text(
                appName,
                color = ObsidianColors.MutedText,
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
                letterSpacing = 2.sp
            )
            Spacer(Modifier.size(44.dp))
        }

        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            PadlockShieldLogo(size = 86.dp)
            Spacer(Modifier.height(16.dp))
            Text(mode.title, color = Color.White, fontSize = 24.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(22.dp))

            Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                repeat(5) { idx ->
                    val filled = idx < digits.length
                    Box(
                        modifier = Modifier
                            .size(16.dp)
                            .clip(CircleShape)
                            .background(if (filled) Color.White else Color.White.copy(alpha = 0.08f))
                            .border(
                                2.dp,
                                if (filled) Color.White else Color.White.copy(alpha = 0.42f),
                                CircleShape
                            )
                    )
                }
            }

            Spacer(Modifier.height(12.dp))
            Text(
                text = errorText ?: "",
                color = ObsidianColors.DangerText,
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold
            )
        }

        val rows = listOf(
            listOf("1", "2", "3"),
            listOf("4", "5", "6"),
            listOf("7", "8", "9")
        )

        Column(
            verticalArrangement = Arrangement.spacedBy(16.dp),
            modifier = Modifier.padding(bottom = 16.dp)
        ) {
            rows.forEach { row ->
                Row(horizontalArrangement = Arrangement.spacedBy(20.dp)) {
                    row.forEach { key ->
                        DarkKeypadButton(label = key) {
                            if (digits.length < 5) {
                                errorText = null
                                digits += key
                                if (digits.length == 5 && !onSubmit(digits)) {
                                    errorText = "PIN tidak cocok. Coba lagi."
                                    digits = ""
                                }
                            }
                        }
                    }
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(20.dp)) {
                if (mode == PinMode.UNLOCK && fingerprintEnabled) {
                    DarkIconKeypadButton(onClick = onFingerprintClick) {
                        Icon(
                            imageVector = Icons.Default.Fingerprint,
                            contentDescription = "Sidik Jari",
                            tint = Color.White,
                            modifier = Modifier.size(32.dp)
                        )
                    }
                } else {
                    Spacer(Modifier.size(74.dp))
                }

                DarkKeypadButton(label = "0") {
                    if (digits.length < 5) {
                        errorText = null
                        digits += "0"
                        if (digits.length == 5 && !onSubmit(digits)) {
                            errorText = "PIN tidak cocok. Coba lagi."
                            digits = ""
                        }
                    }
                }

                DarkIconKeypadButton(onClick = { if (digits.isNotEmpty()) digits = digits.dropLast(1) }) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.Backspace,
                        contentDescription = "Hapus",
                        tint = Color.White,
                        modifier = Modifier.size(24.dp)
                    )
                }
            }
        }
    }
}

@Composable
private fun DarkKeypadButton(label: String, onClick: () -> Unit) {
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .size(74.dp)
            .clip(CircleShape)
            .background(Color.White.copy(alpha = 0.08f))
            .border(1.dp, Color.White.copy(alpha = 0.24f), CircleShape)
            .clickable(onClick = onClick)
    ) {
        Text(label, color = Color.White, fontSize = 26.sp, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
private fun DarkIconKeypadButton(onClick: () -> Unit, content: @Composable () -> Unit) {
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .size(74.dp)
            .clip(CircleShape)
            .background(Color.White.copy(alpha = 0.06f))
            .border(1.dp, Color.White.copy(alpha = 0.20f), CircleShape)
            .clickable(onClick = onClick)
    ) {
        content()
    }
}
`,
  },
  {
    path: "app/src/main/java/id/privatvn/app/ui/screens/MediaVaultScreen.kt",
    group: "UI Jetpack Compose",
    description: "Brankas Foto & Video lengkap (picker, viewer, video player, restore)",
    content: `package id.privatvn.app.ui.screens

import android.app.Activity
import android.graphics.Bitmap
import android.net.Uri
import android.widget.MediaController
import android.widget.VideoView
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.IntentSenderRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Image
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.RestoreFromTrash
import androidx.compose.material.icons.filled.Videocam
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import id.privatvn.app.data.DeleteOriginalResult
import id.privatvn.app.data.MediaType
import id.privatvn.app.data.MediaVaultManager
import id.privatvn.app.data.MediaVaultRecord
import id.privatvn.app.data.VaultStore
import id.privatvn.app.ui.theme.ObsidianColors
import id.privatvn.app.ui.theme.darkGlassCard
import kotlinx.coroutines.launch

private enum class MediaFilter(val label: String) {
    ALL("Semua"),
    PHOTO("Foto"),
    VIDEO("Video")
}

private fun formatFileSize(bytes: Long): String {
    if (bytes < 1024L) return "$bytes B"
    val kb = bytes / 1024.0
    if (kb < 1024.0) return String.format("%.0f KB", kb)
    val mb = kb / 1024.0
    return String.format("%.1f MB", mb)
}

@Composable
fun MediaVaultScreen(
    mediaItems: List<MediaVaultRecord>,
    transparency: Float,
    mediaVault: MediaVaultManager,
    store: VaultStore,
    onBack: () -> Unit
) {
    val scope = rememberCoroutineScope()
    var filter by remember { mutableStateOf(MediaFilter.ALL) }
    var activeItem by remember { mutableStateOf<MediaVaultRecord?>(null) }
    var confirmDeleteItem by remember { mutableStateOf<MediaVaultRecord?>(null) }
    var statusNotice by remember { mutableStateOf<String?>(null) }
    var isImporting by remember { mutableStateOf(false) }

    val deleteOriginalLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartIntentSenderForResult()
    ) { result ->
        statusNotice = if (result.resultCode == Activity.RESULT_OK) {
            "File asli berhasil dihapus dari Galeri."
        } else {
            "Tersimpan di brankas. File asli masih di Galeri."
        }
    }

    val pickMediaLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenMultipleDocuments()
    ) { uris: List<Uri> ->
        if (uris.isEmpty()) return@rememberLauncherForActivityResult
        scope.launch {
            isImporting = true
            val imported = mediaVault.importMediaUris(uris)
            if (imported.isNotEmpty()) {
                store.addMediaItems(imported)
                statusNotice = "\${imported.size} file diamankan ke brankas."
                when (val delRes = mediaVault.tryDeleteOriginals(uris)) {
                    is DeleteOriginalResult.NeedsUserConfirmation -> {
                        deleteOriginalLauncher.launch(
                            IntentSenderRequest.Builder(delRes.intentSender).build()
                        )
                    }
                    is DeleteOriginalResult.Deleted -> {
                        statusNotice = "\${imported.size} file disembunyikan & dihapus dari Galeri."
                    }
                    is DeleteOriginalResult.Skipped -> {
                        // Already safely saved inside private internal vault
                    }
                }
            } else {
                statusNotice = "Gagal menyalin media. Coba pilih file lain."
            }
            isImporting = false
        }
    }

    val filtered = remember(mediaItems, filter) {
        when (filter) {
            MediaFilter.ALL -> mediaItems
            MediaFilter.PHOTO -> mediaItems.filter { it.mediaType == MediaType.PHOTO }
            MediaFilter.VIDEO -> mediaItems.filter { it.mediaType == MediaType.VIDEO }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(horizontal = 20.dp, vertical = 16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            IconButton(
                onClick = onBack,
                modifier = Modifier.size(44.dp).darkGlassCard(transparency, 99.dp)
            ) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Kembali", tint = Color.White)
            }
            Text("Foto & Video", color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.Bold)
            IconButton(
                onClick = { pickMediaLauncher.launch(arrayOf("image/*", "video/*")) },
                modifier = Modifier.size(44.dp).darkGlassCard(transparency, 99.dp)
            ) {
                Icon(Icons.Default.Add, contentDescription = "Tambah Media", tint = Color.White)
            }
        }

        Spacer(Modifier.height(14.dp))

        // Filter tabs
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .darkGlassCard(transparency, 16.dp)
                .padding(4.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            MediaFilter.entries.forEach { tab ->
                val active = filter == tab
                val count = when (tab) {
                    MediaFilter.ALL -> mediaItems.size
                    MediaFilter.PHOTO -> mediaItems.count { it.mediaType == MediaType.PHOTO }
                    MediaFilter.VIDEO -> mediaItems.count { it.mediaType == MediaType.VIDEO }
                }
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .weight(1f)
                        .height(38.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(if (active) Color.White else Color.Transparent)
                        .clickable { filter = tab }
                ) {
                    Text(
                        "\${tab.label} ($count)",
                        color = if (active) Color(0xFF09090B) else Color.White,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }

        statusNotice?.let { notice ->
            Spacer(Modifier.height(10.dp))
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(14.dp))
                    .background(Color.White.copy(alpha = 0.08f))
                    .border(1.dp, Color.White.copy(alpha = 0.18f), RoundedCornerShape(14.dp))
                    .padding(horizontal = 12.dp, vertical = 9.dp)
            ) {
                Text(notice, color = Color.White, fontSize = 11.5.sp, modifier = Modifier.weight(1f))
                Icon(
                    Icons.Default.Close,
                    contentDescription = "Tutup",
                    tint = ObsidianColors.MutedText,
                    modifier = Modifier.size(16.dp).clickable { statusNotice = null }
                )
            }
        }

        Spacer(Modifier.height(12.dp))

        if (filtered.isEmpty()) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier.weight(1f).fillMaxWidth()
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier
                        .fillMaxWidth()
                        .darkGlassCard(transparency, 24.dp)
                        .padding(28.dp)
                ) {
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .size(56.dp)
                            .clip(CircleShape)
                            .background(Color.White.copy(alpha = 0.08f))
                    ) {
                        Icon(
                            imageVector = if (filter == MediaFilter.VIDEO) Icons.Default.Videocam else Icons.Default.Image,
                            contentDescription = null,
                            tint = Color.White,
                            modifier = Modifier.size(28.dp)
                        )
                    }
                    Spacer(Modifier.height(14.dp))
                    Text(
                        "Belum ada media tersembunyi",
                        color = Color.White,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(Modifier.height(6.dp))
                    Text(
                        "File disimpan aman di memori privat aplikasi sehingga tidak muncul di Galeri.",
                        color = ObsidianColors.MutedText,
                        fontSize = 12.sp,
                        textAlign = TextAlign.Center
                    )
                }
            }
        } else {
            LazyVerticalGrid(
                columns = GridCells.Fixed(3),
                verticalArrangement = Arrangement.spacedBy(10.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.weight(1f)
            ) {
                items(filtered, key = { it.id }) { item ->
                    MediaGridTile(
                        record = item,
                        mediaVault = mediaVault,
                        onClick = { activeItem = item }
                    )
                }
            }
        }

        Spacer(Modifier.height(12.dp))

        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .fillMaxWidth()
                .height(54.dp)
                .clip(RoundedCornerShape(22.dp))
                .background(Color.White)
                .clickable(enabled = !isImporting) {
                    pickMediaLauncher.launch(arrayOf("image/*", "video/*"))
                }
        ) {
            Text(
                text = if (isImporting) "Menyimpan..." else "Tambah Foto / Video",
                color = Color(0xFF09090B),
                fontSize = 15.sp,
                fontWeight = FontWeight.Bold
            )
        }
    }

    // Full-screen photo viewer or video player
    activeItem?.let { record ->
        MediaViewerOverlay(
            record = record,
            mediaVault = mediaVault,
            onClose = { activeItem = null },
            onRestore = {
                scope.launch {
                    val ok = mediaVault.restoreToGallery(record)
                    if (ok) {
                        store.removeMediaItem(record.id)
                        activeItem = null
                        statusNotice = "\${record.displayName} dikembalikan ke Galeri."
                    } else {
                        statusNotice = "Gagal mengembalikan file ke Galeri."
                    }
                }
            },
            onDeleteRequest = {
                confirmDeleteItem = record
            }
        )
    }

    confirmDeleteItem?.let { target ->
        AlertDialog(
            onDismissRequest = { confirmDeleteItem = null },
            containerColor = Color(0xFF121318),
            titleContentColor = Color.White,
            textContentColor = ObsidianColors.MutedText,
            title = { Text("Hapus Permanen?") },
            text = { Text("\${target.displayName} akan dihapus permanen dari brankas dan tidak bisa dikembalikan.") },
            confirmButton = {
                TextButton(onClick = {
                    scope.launch {
                        mediaVault.deletePermanently(target)
                        store.removeMediaItem(target.id)
                        confirmDeleteItem = null
                        activeItem = null
                        statusNotice = "\${target.displayName} dihapus permanen."
                    }
                }) {
                    Text("Hapus", color = ObsidianColors.DangerText)
                }
            },
            dismissButton = {
                TextButton(onClick = { confirmDeleteItem = null }) {
                    Text("Batal", color = Color.White)
                }
            }
        )
    }
}

@Composable
private fun MediaGridTile(
    record: MediaVaultRecord,
    mediaVault: MediaVaultManager,
    onClick: () -> Unit
) {
    var thumb by remember(record.id) { mutableStateOf<Bitmap?>(null) }
    LaunchedEffect(record.id) {
        thumb = mediaVault.loadThumbnail(record)
    }

    Box(
        modifier = Modifier
            .aspectRatio(1f)
            .clip(RoundedCornerShape(16.dp))
            .background(Color(0xFF14151A))
            .border(1.dp, Color.White.copy(alpha = 0.16f), RoundedCornerShape(16.dp))
            .clickable(onClick = onClick)
    ) {
        if (thumb != null) {
            Image(
                bitmap = thumb!!.asImageBitmap(),
                contentDescription = record.displayName,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize()
            )
        } else {
            Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                Icon(
                    imageVector = if (record.mediaType == MediaType.VIDEO) Icons.Default.Videocam else Icons.Default.Image,
                    contentDescription = null,
                    tint = ObsidianColors.MutedText
                )
            }
        }

        if (record.mediaType == MediaType.VIDEO) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .align(Alignment.Center)
                    .size(34.dp)
                    .clip(CircleShape)
                    .background(Color.Black.copy(alpha = 0.65f))
                    .border(1.dp, Color.White.copy(alpha = 0.55f), CircleShape)
            ) {
                Icon(Icons.Default.PlayArrow, contentDescription = "Video", tint = Color.White, modifier = Modifier.size(20.dp))
            }
        }
    }
}

@Composable
private fun MediaViewerOverlay(
    record: MediaVaultRecord,
    mediaVault: MediaVaultManager,
    onClose: () -> Unit,
    onRestore: () -> Unit,
    onDeleteRequest: () -> Unit
) {
    var fullBitmap by remember(record.id) { mutableStateOf<Bitmap?>(null) }
    val videoFile = remember(record.id) { mediaVault.getPrivateFile(record) }

    LaunchedEffect(record.id) {
        if (record.mediaType == MediaType.PHOTO) {
            fullBitmap = mediaVault.loadFullImage(record)
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xF5050507))
            .statusBarsPadding()
            .navigationBarsPadding()
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Top bar
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 12.dp)
            ) {
                IconButton(
                    onClick = onClose,
                    modifier = Modifier
                        .size(42.dp)
                        .clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.12f))
                ) {
                    Icon(Icons.Default.Close, contentDescription = "Tutup", tint = Color.White)
                }
                Spacer(Modifier.width(12.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        record.displayName,
                        color = Color.White,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Text(
                        "\${record.mediaType.label} · \${formatFileSize(record.sizeBytes)}",
                        color = ObsidianColors.MutedText,
                        fontSize = 11.sp
                    )
                }
            }

            // Content
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier.weight(1f).fillMaxWidth().padding(horizontal = 8.dp)
            ) {
                if (record.mediaType == MediaType.VIDEO) {
                    AndroidView(
                        factory = { ctx ->
                            VideoView(ctx).apply {
                                val controller = MediaController(ctx)
                                controller.setAnchorView(this)
                                setMediaController(controller)
                                setVideoURI(Uri.fromFile(videoFile))
                                setOnPreparedListener { mp ->
                                    mp.isLooping = false
                                    start()
                                }
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    )
                } else {
                    if (fullBitmap != null) {
                        Image(
                            bitmap = fullBitmap!!.asImageBitmap(),
                            contentDescription = record.displayName,
                            contentScale = ContentScale.Fit,
                            modifier = Modifier.fillMaxSize()
                        )
                    } else {
                        Text("Memuat gambar...", color = ObsidianColors.MutedText, fontSize = 13.sp)
                    }
                }
            }

            // Bottom action bar
            Row(
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 16.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.Center,
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color.White)
                        .clickable(onClick = onRestore)
                ) {
                    Icon(Icons.Default.RestoreFromTrash, contentDescription = null, tint = Color(0xFF09090B), modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("Kembalikan", color = Color(0xFF09090B), fontSize = 13.sp, fontWeight = FontWeight.Bold)
                }

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.Center,
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0x33EF4444))
                        .border(1.dp, Color(0x66FCA5A5), RoundedCornerShape(16.dp))
                        .clickable(onClick = onDeleteRequest)
                ) {
                    Icon(Icons.Default.Delete, contentDescription = null, tint = ObsidianColors.DangerText, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("Hapus", color = ObsidianColors.DangerText, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}
`,
  },
  {
    path: "app/src/main/java/id/privatvn/app/ui/screens/CoreScreens.kt",
    group: "UI Jetpack Compose",
    description: "Splash, Beranda dual-card, Hidden Apps, Tambah Aplikasi & Pengaturan",
    content: `package id.privatvn.app.ui.screens

import android.graphics.Bitmap
import android.graphics.Canvas as AndroidCanvas
import android.graphics.drawable.Drawable
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.PermMedia
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import id.privatvn.app.data.DarkThemeVariant
import id.privatvn.app.data.HiddenAppRecord
import id.privatvn.app.data.InstalledAppInfo
import id.privatvn.app.data.InstalledAppsRepository
import id.privatvn.app.data.LockTimeout
import id.privatvn.app.data.VaultState
import id.privatvn.app.security.AppHiderManager
import id.privatvn.app.security.HideMethod
import id.privatvn.app.ui.components.PadlockShieldLogo
import id.privatvn.app.ui.theme.ObsidianColors
import id.privatvn.app.ui.theme.darkGlassCard
import kotlinx.coroutines.delay

private fun drawableToBitmap(drawable: Drawable, sizePx: Int = 96): Bitmap {
    val bitmap = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888)
    val canvas = AndroidCanvas(bitmap)
    drawable.setBounds(0, 0, canvas.width, canvas.height)
    drawable.draw(canvas)
    return bitmap
}

@Composable
private fun AppDrawableIcon(drawable: Drawable?, fallbackText: String, size: Dp = 48.dp) {
    val bitmap = remember(drawable) {
        drawable?.let { runCatching { drawableToBitmap(it, 96).asImageBitmap() }.getOrNull() }
    }
    if (bitmap != null) {
        Image(
            bitmap = bitmap,
            contentDescription = fallbackText,
            modifier = Modifier
                .size(size)
                .clip(RoundedCornerShape(14.dp))
        )
    } else {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .size(size)
                .clip(RoundedCornerShape(14.dp))
                .background(Color.White.copy(alpha = 0.12f))
                .border(1.dp, Color.White.copy(alpha = 0.24f), RoundedCornerShape(14.dp))
        ) {
            Text(
                text = fallbackText.take(2).uppercase(),
                color = Color.White,
                fontWeight = FontWeight.Bold,
                fontSize = 15.sp
            )
        }
    }
}

@Composable
private fun DarkSearchBar(
    query: String,
    placeholder: String,
    transparency: Float,
    onQueryChange: (String) -> Unit
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
            .height(48.dp)
            .darkGlassCard(transparency, 16.dp)
            .padding(horizontal = 14.dp)
    ) {
        Icon(Icons.Default.Search, contentDescription = null, tint = ObsidianColors.MutedText, modifier = Modifier.size(18.dp))
        Spacer(Modifier.width(10.dp))
        Box(modifier = Modifier.weight(1f)) {
            if (query.isEmpty()) {
                Text(placeholder, color = ObsidianColors.MutedText, fontSize = 14.sp)
            }
            BasicTextField(
                value = query,
                onValueChange = onQueryChange,
                singleLine = true,
                textStyle = TextStyle(color = Color.White, fontSize = 14.sp, fontWeight = FontWeight.Medium),
                cursorBrush = SolidColor(Color.White),
                modifier = Modifier.fillMaxWidth()
            )
        }
    }
}

@Composable
fun SplashScreen(appName: String, onFinished: () -> Unit) {
    val latestOnFinished by rememberUpdatedState(onFinished)
    LaunchedEffect(Unit) {
        delay(1700)
        latestOnFinished()
    }
    Column(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(32.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Spacer(Modifier.height(40.dp))
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            PadlockShieldLogo(size = 148.dp)
            Spacer(Modifier.height(22.dp))
            Text(
                appName,
                color = Color.White,
                fontSize = 30.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = 4.sp
            )
            Spacer(Modifier.height(6.dp))
            Text("App Hider & Vault", color = ObsidianColors.MutedText, fontSize = 14.sp)
        }
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.padding(bottom = 36.dp)
        ) {
            LinearProgressIndicator(
                modifier = Modifier
                    .fillMaxWidth(0.72f)
                    .height(6.dp)
                    .clip(CircleShape),
                color = Color.White,
                trackColor = Color.White.copy(alpha = 0.16f)
            )
            Spacer(Modifier.height(10.dp))
            Text("Memuat aplikasi...", color = ObsidianColors.MutedText, fontSize = 13.sp)
        }
    }
}

@Composable
fun HomeScreen(
    appName: String,
    hiddenCount: Int,
    mediaCount: Int,
    hasPin: Boolean,
    transparency: Float,
    totalHideActive: Boolean,
    onHiddenApps: () -> Unit,
    onMediaVault: () -> Unit,
    onAddApps: () -> Unit,
    onSettings: () -> Unit,
    onLockNow: (() -> Unit)?
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .navigationBarsPadding()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(
                text = if (totalHideActive) "Sembunyi Total Aktif" else "Mode Brankas",
                color = if (totalHideActive) Color(0xFF6EE7B7) else ObsidianColors.MutedText,
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                if (onLockNow != null) {
                    IconButton(
                        onClick = onLockNow,
                        modifier = Modifier
                            .size(44.dp)
                            .darkGlassCard(transparency, 99.dp)
                    ) {
                        Icon(Icons.Default.Lock, contentDescription = "Kunci", tint = Color.White)
                    }
                }
                IconButton(
                    onClick = onSettings,
                    modifier = Modifier
                        .size(44.dp)
                        .darkGlassCard(transparency, 99.dp)
                ) {
                    Icon(Icons.Default.Settings, contentDescription = "Pengaturan", tint = Color.White)
                }
            }
        }
        Spacer(Modifier.height(10.dp))
        Column(
            modifier = Modifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            PadlockShieldLogo(size = 108.dp)
            Spacer(Modifier.height(12.dp))
            Text(
                appName,
                color = Color.White,
                fontSize = 27.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = 3.sp
            )
            Spacer(Modifier.height(4.dp))
            Text("App Hider & Media Vault", color = Color(0xFFD4D4D8), fontSize = 13.sp, fontWeight = FontWeight.Medium)
            Text("Sembunyikan Aplikasi, Foto & Video dengan Aman", color = ObsidianColors.MutedText, fontSize = 11.5.sp)
        }
        Spacer(Modifier.height(22.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Column(
                modifier = Modifier
                    .weight(1f)
                    .darkGlassCard(transparency, 24.dp)
                    .clickable(onClick = onHiddenApps)
                    .padding(18.dp)
            ) {
                Icon(Icons.Default.VisibilityOff, contentDescription = null, tint = Color.White, modifier = Modifier.size(20.dp))
                Spacer(Modifier.height(10.dp))
                Text("$hiddenCount", color = Color.White, fontSize = 32.sp, fontWeight = FontWeight.ExtraBold)
                Text("Aplikasi Disembunyikan", color = ObsidianColors.MutedText, fontSize = 11.5.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }

            Column(
                modifier = Modifier
                    .weight(1f)
                    .darkGlassCard(transparency, 24.dp)
                    .clickable(onClick = onMediaVault)
                    .padding(18.dp)
            ) {
                Icon(Icons.Default.PermMedia, contentDescription = null, tint = Color.White, modifier = Modifier.size(20.dp))
                Spacer(Modifier.height(10.dp))
                Text("$mediaCount", color = Color.White, fontSize = 32.sp, fontWeight = FontWeight.ExtraBold)
                Text("Foto & Video", color = ObsidianColors.MutedText, fontSize = 11.5.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
        }

        Spacer(Modifier.height(14.dp))
        DarkActionButton("Hidden Apps", transparency, primary = true, onClick = onHiddenApps)
        Spacer(Modifier.height(10.dp))
        DarkActionButton("Brankas Foto & Video", transparency, primary = false, onClick = onMediaVault)
        Spacer(Modifier.height(10.dp))
        DarkActionButton("Tambah Aplikasi", transparency, primary = false, onClick = onAddApps)
        Spacer(Modifier.height(14.dp))

        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(22.dp))
                .background(if (hasPin) ObsidianColors.SuccessGlassBg else ObsidianColors.WarningGlassBg)
                .border(
                    1.dp,
                    if (hasPin) ObsidianColors.SuccessGlassBorder else ObsidianColors.WarningGlassBorder,
                    RoundedCornerShape(22.dp)
                )
                .clickable(onClick = onSettings)
                .padding(16.dp)
        ) {
            Icon(
                imageVector = if (hasPin) Icons.Default.Shield else Icons.Default.Warning,
                contentDescription = null,
                tint = Color.White,
                modifier = Modifier.size(22.dp)
            )
            Spacer(Modifier.width(12.dp))
            Text(
                text = if (hasPin) "Status Keamanan: Aktif"
                else "Status Keamanan: Belum Aktif - Buat PIN di Pengaturan",
                color = Color.White,
                fontWeight = FontWeight.Bold,
                fontSize = 13.sp
            )
        }
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun HiddenAppsScreen(
    hiddenApps: List<HiddenAppRecord>,
    transparency: Float,
    hiderManager: AppHiderManager,
    onBack: () -> Unit,
    onAddClick: () -> Unit,
    onLaunch: (HiddenAppRecord) -> Unit,
    onUnhide: (HiddenAppRecord) -> Unit,
    onOpenAll: () -> Unit
) {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current
    val repo = remember { InstalledAppsRepository(context) }
    var query by remember { mutableStateOf("") }
    var menuApp by remember { mutableStateOf<HiddenAppRecord?>(null) }
    val filtered = hiddenApps.filter {
        it.appName.contains(query, ignoreCase = true) ||
            it.packageName.contains(query, ignoreCase = true)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(horizontal = 20.dp, vertical = 16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            IconButton(onClick = onBack, modifier = Modifier.size(44.dp).darkGlassCard(transparency, 99.dp)) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Kembali", tint = Color.White)
            }
            Text("Aplikasi Tersembunyi", color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.Bold)
            IconButton(onClick = onAddClick, modifier = Modifier.size(44.dp).darkGlassCard(transparency, 99.dp)) {
                Icon(Icons.Default.Add, contentDescription = "Tambah", tint = Color.White)
            }
        }
        Spacer(Modifier.height(14.dp))
        DarkSearchBar(query, "Cari aplikasi...", transparency) { query = it }
        Spacer(Modifier.height(8.dp))
        Text("Ketuk untuk membuka · Tekan lama untuk opsi keluarkan / perintah ADB", color = ObsidianColors.MutedText, fontSize = 11.sp)
        Spacer(Modifier.height(12.dp))

        LazyVerticalGrid(
            columns = GridCells.Fixed(3),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.weight(1f)
        ) {
            items(filtered, key = { it.packageName }) { app ->
                val icon = remember(app.packageName) { repo.loadIcon(app.packageName) }
                val isSystemHidden = app.hideMethod == HideMethod.DEVICE_OWNER.name || app.hideMethod == HideMethod.ROOT.name
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier
                        .darkGlassCard(transparency, 20.dp)
                        .combinedClickable(
                            onClick = { onLaunch(app) },
                            onLongClick = { menuApp = app }
                        )
                        .padding(12.dp)
                ) {
                    AppDrawableIcon(icon, app.appName, size = 50.dp)
                    Spacer(Modifier.height(7.dp))
                    Text(
                        app.appName,
                        color = Color.White,
                        fontSize = 11.5.sp,
                        fontWeight = FontWeight.SemiBold,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Text(
                        if (isSystemHidden) "Total" else "Brankas",
                        color = if (isSystemHidden) Color(0xFF6EE7B7) else ObsidianColors.MutedText,
                        fontSize = 9.5.sp,
                        fontWeight = FontWeight.Medium
                    )
                }
            }
        }

        Spacer(Modifier.height(12.dp))
        DarkActionButton("Buka Semua", transparency, primary = false, onClick = onOpenAll)
    }

    menuApp?.let { target ->
        val isSystemHidden = target.hideMethod == HideMethod.DEVICE_OWNER.name || target.hideMethod == HideMethod.ROOT.name
        AlertDialog(
            onDismissRequest = { menuApp = null },
            containerColor = Color(0xFF121318),
            titleContentColor = Color.White,
            textContentColor = ObsidianColors.MutedText,
            title = { Text(target.appName) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(target.packageName, fontSize = 12.sp)
                    Text(
                        if (isSystemHidden) "Status: Disembunyikan total dari beranda."
                        else "Status: Tersimpan di brankas. Gunakan Device Owner/Root atau salin perintah ADB di bawah untuk menghapus dari beranda.",
                        fontSize = 12.sp,
                        color = Color(0xFFD4D4D8)
                    )
                    if (!isSystemHidden) {
                        TextButton(onClick = {
                            clipboard.setText(AnnotatedString(hiderManager.buildAdbHideCommand(target.packageName)))
                            menuApp = null
                        }) {
                            Text("Salin Perintah ADB Hide", color = Color(0xFF6EE7B7))
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    menuApp = null
                    onUnhide(target)
                }) { Text("Keluarkan", color = Color(0xFFFCD34D)) }
            },
            dismissButton = {
                TextButton(onClick = {
                    menuApp = null
                    onLaunch(target)
                }) { Text("Buka", color = Color.White) }
            }
        )
    }
}

@Composable
fun AddAppsScreen(
    alreadyHidden: Set<String>,
    transparency: Float,
    totalHideActive: Boolean,
    onBack: () -> Unit,
    onAddSelected: (List<InstalledAppInfo>) -> Unit
) {
    val context = LocalContext.current
    var apps by remember { mutableStateOf<List<InstalledAppInfo>>(emptyList()) }
    var selected by remember { mutableStateOf<Set<String>>(emptySet()) }
    var query by remember { mutableStateOf("") }

    LaunchedEffect(Unit) {
        apps = InstalledAppsRepository(context)
            .loadLaunchableApps()
            .filterNot { it.packageName in alreadyHidden }
    }

    val filtered = apps.filter {
        it.appName.contains(query, ignoreCase = true) ||
            it.packageName.contains(query, ignoreCase = true)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(horizontal = 20.dp, vertical = 16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            IconButton(onClick = onBack, modifier = Modifier.size(44.dp).darkGlassCard(transparency, 99.dp)) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Kembali", tint = Color.White)
            }
            Text("Tambah Aplikasi", color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.size(44.dp))
        }
        Spacer(Modifier.height(12.dp))
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(14.dp))
                .background(if (totalHideActive) ObsidianColors.SuccessGlassBg else ObsidianColors.WarningGlassBg)
                .border(
                    1.dp,
                    if (totalHideActive) ObsidianColors.SuccessGlassBorder else ObsidianColors.WarningGlassBorder,
                    RoundedCornerShape(14.dp)
                )
                .padding(horizontal = 12.dp, vertical = 9.dp)
        ) {
            Text(
                text = if (totalHideActive) {
                    "Otomatis Sembunyi Total: aplikasi yang dipilih langsung hilang dari beranda."
                } else {
                    "Belum ada izin Device Owner / Root: aplikasi masuk ke brankas. Aktifkan via ADB di Pengaturan agar hilang total dari beranda."
                },
                color = Color.White,
                fontSize = 11.sp
            )
        }
        Spacer(Modifier.height(12.dp))
        DarkSearchBar(query, "Cari nama atau package...", transparency) { query = it }
        Spacer(Modifier.height(12.dp))

        LazyColumn(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            items(filtered, key = { it.packageName }) { app ->
                val checked = app.packageName in selected
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .darkGlassCard(transparency, 20.dp, borderAlpha = if (checked) 0.72f else 0.18f)
                        .clickable {
                            selected = if (checked) selected - app.packageName else selected + app.packageName
                        }
                        .padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    AppDrawableIcon(app.icon, app.appName, size = 44.dp)
                    Spacer(Modifier.width(12.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(app.appName, color = Color.White, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text(app.packageName, color = ObsidianColors.MutedText, fontSize = 11.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                    Spacer(Modifier.width(10.dp))
                    Box(
                        modifier = Modifier
                            .size(26.dp)
                            .clip(CircleShape)
                            .background(if (checked) Color.White else Color.Transparent)
                            .border(2.dp, if (checked) Color.White else Color.White.copy(alpha = 0.45f), CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        if (checked) {
                            Icon(Icons.Default.Check, null, tint = Color(0xFF09090B), modifier = Modifier.size(16.dp))
                        }
                    }
                }
            }
        }
        Spacer(Modifier.height(12.dp))
        DarkActionButton("Tambah (\${selected.size})", transparency, primary = true) {
            if (selected.isNotEmpty()) {
                onAddSelected(apps.filter { it.packageName in selected })
            }
        }
    }
}

@Composable
fun SettingsScreen(
    state: VaultState,
    deviceOwnerActive: Boolean,
    rootPresent: Boolean,
    deviceOwnerCommand: String,
    onBack: () -> Unit,
    onCreatePin: () -> Unit,
    onChangePin: () -> Unit,
    onDeletePin: () -> Unit,
    onFingerprintChange: (Boolean) -> Unit,
    onAutoLockChange: (Boolean) -> Unit,
    onTimeoutChange: (LockTimeout) -> Unit,
    onThemeChange: (DarkThemeVariant) -> Unit,
    onTransparencyChange: (Float) -> Unit,
    onHideIconChange: (Boolean) -> Unit,
    onAppNameChange: (String) -> Unit,
    onAutoRehideChange: (Boolean) -> Unit
) {
    val clipboard = LocalClipboardManager.current
    var copiedAdb by remember { mutableStateOf(false) }
    var showNameDialog by remember { mutableStateOf(false) }
    var draftName by remember(state.appName) { mutableStateOf(state.appName) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .navigationBarsPadding()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            IconButton(onClick = onBack, modifier = Modifier.size(44.dp).darkGlassCard(state.transparency, 99.dp)) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Kembali", tint = Color.White)
            }
            Text("Pengaturan", color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.size(44.dp))
        }

        Text("Keamanan", color = ObsidianColors.MutedText, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
        DarkActionButton(
            label = if (state.hasPin) "Ubah PIN" else "Buat PIN",
            transparency = state.transparency,
            primary = true,
            onClick = if (state.hasPin) onChangePin else onCreatePin
        )
        if (state.hasPin) {
            DarkActionButton("Hapus PIN", state.transparency, primary = false, onClick = onDeletePin)
        }
        SettingSwitchRow("Sidik Jari", state.fingerprintEnabled, state.transparency, onFingerprintChange)
        SettingSwitchRow("Kunci Otomatis", state.autoLock, state.transparency, onAutoLockChange)

        Column(modifier = Modifier.fillMaxWidth().darkGlassCard(state.transparency, 20.dp).padding(16.dp)) {
            Text("Timeout Kunci", color = Color.White, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
            Spacer(Modifier.height(10.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                LockTimeout.entries.forEach { opt ->
                    val active = state.timeout == opt
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .weight(1f)
                            .height(38.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(if (active) Color.White else Color.White.copy(alpha = 0.08f))
                            .clickable { onTimeoutChange(opt) }
                    ) {
                        Text(
                            opt.label,
                            color = if (active) Color(0xFF09090B) else Color.White,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }

        Text("Tampilan", color = ObsidianColors.MutedText, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
        Column(modifier = Modifier.fillMaxWidth().darkGlassCard(state.transparency, 20.dp).padding(16.dp)) {
            Text("Tema Gelap", color = Color.White, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
            Spacer(Modifier.height(10.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                DarkThemeVariant.entries.forEach { variant ->
                    val active = state.themeVariant == variant
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .weight(1f)
                            .height(38.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(if (active) Color.White else Color.White.copy(alpha = 0.08f))
                            .clickable { onThemeChange(variant) }
                    ) {
                        Text(
                            variant.label,
                            color = if (active) Color(0xFF09090B) else Color.White,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }

        Column(modifier = Modifier.fillMaxWidth().darkGlassCard(state.transparency, 20.dp).padding(16.dp)) {
            Text(
                "Efek Transparansi: \${(state.transparency * 100).toInt()}%",
                color = Color.White,
                fontWeight = FontWeight.SemiBold,
                fontSize = 14.sp
            )
            Slider(
                value = state.transparency,
                onValueChange = onTransparencyChange,
                valueRange = 0.25f..1f,
                colors = SliderDefaults.colors(
                    thumbColor = Color.White,
                    activeTrackColor = Color.White,
                    inactiveTrackColor = Color.White.copy(alpha = 0.22f)
                )
            )
        }

        Text("Sembunyi Total Otomatis", color = ObsidianColors.MutedText, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
        SettingSwitchRow("Sembunyikan Ulang Saat Kembali", state.autoRehideOnReturn, state.transparency, onAutoRehideChange)

        Column(modifier = Modifier.fillMaxWidth().darkGlassCard(state.transparency, 20.dp).padding(16.dp)) {
            Text(
                text = when {
                    deviceOwnerActive -> "Status: Device Owner Aktif (Sembunyi Total)"
                    rootPresent -> "Status: Root Terdeteksi (Sembunyi Total)"
                    else -> "Status: Belum Ada Izin Sistem (Mode Brankas)"
                },
                color = if (deviceOwnerActive || rootPresent) Color(0xFF6EE7B7) else Color(0xFFFCD34D),
                fontWeight = FontWeight.Bold,
                fontSize = 13.sp
            )
            Spacer(Modifier.height(6.dp))
            Text(
                text = if (deviceOwnerActive || rootPresent) {
                    "Setiap aplikasi yang ditambahkan otomatis hilang dari beranda perangkat."
                } else {
                    "Jalankan perintah ADB ini di komputer agar aplikasi otomatis hilang total dari beranda:"
                },
                color = ObsidianColors.MutedText,
                fontSize = 11.5.sp
            )
            if (!deviceOwnerActive) {
                Spacer(Modifier.height(10.dp))
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color.Black.copy(alpha = 0.5f))
                        .border(1.dp, Color.White.copy(alpha = 0.16f), RoundedCornerShape(12.dp))
                        .padding(10.dp)
                ) {
                    Text(deviceOwnerCommand, color = Color.White, fontSize = 10.5.sp)
                }
                Spacer(Modifier.height(8.dp))
                DarkActionButton(
                    label = if (copiedAdb) "Perintah ADB Disalin" else "Salin Perintah Device Owner",
                    transparency = state.transparency,
                    primary = false
                ) {
                    clipboard.setText(AnnotatedString(deviceOwnerCommand))
                    copiedAdb = true
                }
            }
        }

        Text("Aplikasi", color = ObsidianColors.MutedText, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
        SettingSwitchRow("Sembunyikan Ikon PRIVAT VN", state.hideIcon, state.transparency, onHideIconChange)
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .darkGlassCard(state.transparency, 20.dp)
                .clickable { showNameDialog = true }
                .padding(horizontal = 16.dp, vertical = 14.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text("Nama Aplikasi", color = Color.White, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                Text(state.appName, color = ObsidianColors.MutedText, fontSize = 12.sp)
            }
            Text("Ubah", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
        }
    }

    if (showNameDialog) {
        AlertDialog(
            onDismissRequest = { showNameDialog = false },
            containerColor = Color(0xFF121318),
            titleContentColor = Color.White,
            title = { Text("Ubah Nama Aplikasi") },
            text = {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color.White.copy(alpha = 0.08f))
                        .border(1.dp, Color.White.copy(alpha = 0.22f), RoundedCornerShape(12.dp))
                        .padding(12.dp)
                ) {
                    BasicTextField(
                        value = draftName,
                        onValueChange = { if (it.length <= 18) draftName = it },
                        singleLine = true,
                        textStyle = TextStyle(color = Color.White, fontSize = 15.sp),
                        cursorBrush = SolidColor(Color.White),
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    onAppNameChange(draftName)
                    showNameDialog = false
                }) { Text("Simpan", color = Color.White) }
            },
            dismissButton = {
                TextButton(onClick = { showNameDialog = false }) {
                    Text("Batal", color = ObsidianColors.MutedText)
                }
            }
        )
    }
}

@Composable
private fun SettingSwitchRow(
    title: String,
    checked: Boolean,
    transparency: Float,
    onCheckedChange: (Boolean) -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .darkGlassCard(transparency, 20.dp)
            .padding(horizontal = 16.dp, vertical = 10.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(title, color = Color.White, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
        Switch(
            checked = checked,
            onCheckedChange = onCheckedChange,
            colors = SwitchDefaults.colors(
                checkedThumbColor = Color(0xFF09090B),
                checkedTrackColor = Color.White,
                uncheckedThumbColor = Color.White,
                uncheckedTrackColor = Color.White.copy(alpha = 0.16f)
            )
        )
    }
}

@Composable
fun SuccessScreen(message: String, onOk: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(32.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Spacer(Modifier.height(40.dp))
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(136.dp)
                    .clip(CircleShape)
                    .background(Color.White.copy(alpha = 0.08f))
                    .border(1.5.dp, Color.White.copy(alpha = 0.65f), CircleShape)
            ) {
                Icon(Icons.Default.Check, contentDescription = null, tint = Color.White, modifier = Modifier.size(72.dp))
            }
            Spacer(Modifier.height(28.dp))
            Text("Berhasil!", color = Color.White, fontSize = 30.sp, fontWeight = FontWeight.ExtraBold)
            Spacer(Modifier.height(10.dp))
            Text(message, color = ObsidianColors.MutedText, fontSize = 15.sp)
        }
        DarkActionButton("OK", 0.85f, primary = true, onClick = onOk)
    }
}

@Composable
private fun DarkActionButton(
    label: String,
    transparency: Float,
    primary: Boolean,
    onClick: () -> Unit
) {
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .fillMaxWidth()
            .height(54.dp)
            .then(
                if (primary) {
                    Modifier
                        .clip(RoundedCornerShape(22.dp))
                        .background(Color.White)
                } else {
                    Modifier.darkGlassCard(transparency, 22.dp, borderAlpha = 0.28f)
                }
            )
            .clickable(onClick = onClick)
    ) {
        Text(
            label,
            color = if (primary) Color(0xFF09090B) else Color.White,
            fontSize = 15.sp,
            fontWeight = FontWeight.Bold
        )
    }
}
`,
  },
];
