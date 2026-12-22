import { KotlinProjectFile } from './kotlinProjectFiles';

export const KOTLIN_UI_FILES: KotlinProjectFile[] = [
  {
    path: 'app/src/main/java/id/privatvn/app/ui/theme/GlassTheme.kt',
    language: 'kotlin',
    group: 'Tema & Komponen',
    description: 'Tema biru air transparan, glassmorphism blur (API 31+), gelembung & gelombang bawah',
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
import kotlin.math.sin

object AquaColors {
    val TopSky = Color(0xFF39B8F3)
    val MidCerulean = Color(0xFF1479C9)
    val DeepSapphire = Color(0xFF083D7F)
    val WhiteGlassBorder = Color(0x88FFFFFF)
    val AmberGlass = Color(0x55F59E0B)
    val EmeraldGlass = Color(0x4510B981)
}

@Composable
fun Modifier.glassCard(
    transparency: Float = 0.80f,
    cornerRadius: Dp = 24.dp,
    borderAlpha: Float = 0.45f
): Modifier = this
    .clip(RoundedCornerShape(cornerRadius))
    .background(Color.White.copy(alpha = transparency * 0.22f))
    .border(
        width = 1.dp,
        color = Color.White.copy(alpha = borderAlpha),
        shape = RoundedCornerShape(cornerRadius)
    )

@Composable
fun WaterGlassBackground(
    content: @Composable BoxScope.() -> Unit
) {
    val transition = rememberInfiniteTransition(label = "water")
    val wavePhase by transition.animateFloat(
        initialValue = 0f,
        targetValue = (Math.PI * 2).toFloat(),
        animationSpec = infiniteRepeatable(
            animation = tween(9000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "wave"
    )
    val bubbleRise by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(14000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "bubbles"
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    colors = listOf(
                        AquaColors.TopSky,
                        AquaColors.MidCerulean,
                        AquaColors.DeepSapphire
                    )
                )
            )
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height

            // Gelembung air melayang
            val bubbleSpecs = listOf(
                Triple(0.14f, 0.08f, 14f),
                Triple(0.32f, 0.45f, 9f),
                Triple(0.55f, 0.22f, 18f),
                Triple(0.74f, 0.65f, 11f),
                Triple(0.88f, 0.35f, 16f)
            )
            bubbleSpecs.forEach { (xRatio, offset, radius) ->
                val yNorm = (offset - bubbleRise + 1f) % 1f
                val cx = w * xRatio + sin(wavePhase + xRatio * 8f) * 14f
                val cy = h * yNorm
                drawCircle(
                    color = Color.White.copy(alpha = 0.20f),
                    radius = radius,
                    center = Offset(cx, cy)
                )
                drawCircle(
                    color = Color.White.copy(alpha = 0.48f),
                    radius = radius,
                    center = Offset(cx, cy),
                    style = Stroke(width = 1.4f)
                )
            }

            // Gelombang air transparan bagian bawah
            val wave1 = Path().apply {
                moveTo(0f, h * 0.84f)
                var x = 0f
                while (x <= w) {
                    val y = h * 0.84f + sin((x / w) * Math.PI * 2 + wavePhase).toFloat() * 26f
                    lineTo(x, y)
                    x += 16f
                }
                lineTo(w, h)
                lineTo(0f, h)
                close()
            }
            drawPath(wave1, color = Color(0x33BAE6FD))

            val wave2 = Path().apply {
                moveTo(0f, h * 0.90f)
                var x = 0f
                while (x <= w) {
                    val y = h * 0.90f + sin((x / w) * Math.PI * 2 - wavePhase * 1.1f).toFloat() * 20f
                    lineTo(x, y)
                    x += 16f
                }
                lineTo(w, h)
                lineTo(0f, h)
                close()
            }
            drawPath(wave2, color = Color(0x5508326B))
        }
        content()
    }
}
`,
  },
  {
    path: 'app/src/main/java/id/privatvn/app/ui/components/PadlockLogo.kt',
    language: 'kotlin',
    group: 'Tema & Komponen',
    description: 'Logo gembok transparan 3D di dalam perisai dengan cincin orbit (Compose Canvas)',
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

        // Cincin orbit ganda
        rotate(degrees = -22f, pivot = Offset(w / 2f, h * 0.54f)) {
            drawOval(
                color = Color.White.copy(alpha = 0.78f),
                topLeft = Offset(w * 0.04f, h * 0.39f),
                size = Size(w * 0.92f, h * 0.30f),
                style = Stroke(width = 3.2f)
            )
        }
        rotate(degrees = 20f, pivot = Offset(w / 2f, h * 0.54f)) {
            drawOval(
                color = Color(0x99BAE6FD),
                topLeft = Offset(w * 0.08f, h * 0.41f),
                size = Size(w * 0.84f, h * 0.27f),
                style = Stroke(width = 2.4f)
            )
        }

        // Perisai kaca transparan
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
                colors = listOf(Color(0x99FFFFFF), Color(0x447DD3FC), Color(0x770284C7))
            )
        )
        drawPath(
            path = shield,
            color = Color.White.copy(alpha = 0.85f),
            style = Stroke(width = 3.2f)
        )

        // Gagang gembok
        drawArc(
            color = Color.White.copy(alpha = 0.95f),
            startAngle = 180f,
            sweepAngle = 180f,
            useCenter = false,
            topLeft = Offset(w * 0.38f, h * 0.29f),
            size = Size(w * 0.24f, h * 0.28f),
            style = Stroke(width = w * 0.055f, cap = StrokeCap.Round)
        )

        // Bodi gembok 3D
        drawRoundRect(
            brush = Brush.verticalGradient(
                colors = listOf(Color(0xF0FFFFFF), Color(0xBBBAE6FD))
            ),
            topLeft = Offset(w * 0.33f, h * 0.45f),
            size = Size(w * 0.34f, h * 0.26f),
            cornerRadius = CornerRadius(w * 0.075f, w * 0.075f)
        )

        // Lubang kunci
        drawCircle(
            color = Color(0xFF0C4A6E),
            radius = w * 0.036f,
            center = Offset(w * 0.50f, h * 0.56f)
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/id/privatvn/app/ui/navigation/VaultNavHost.kt',
    language: 'kotlin',
    group: 'Layar Compose',
    description: 'Alur navigasi tepat: Splash → Beranda tanpa PIN saat belum dibuat; PIN hanya saat sudah aktif',
    content: `package id.privatvn.app.ui.navigation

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

    WaterGlassBackground {
        // Jika PIN sudah dibuat & aplikasi dibuka ulang / kembali dari background → wajib PIN dulu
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
                    onRequestBiometric(onUnlockSuccess) {}
                }
            )
            return@WaterGlassBackground
        }

        NavHost(navController = navController, startDestination = "splash") {
            composable("splash") {
                SplashScreen(
                    appName = prefs.appName,
                    onFinished = {
                        // ALUR PENTING: Pertama kali dibuka (belum ada PIN) langsung ke Beranda!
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
                    onLaunch = { app ->
                        hiderManager.launchFromVault(app.packageName)
                        successMessage = "Aplikasi \${app.appName} berhasil dibuka."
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
                            successMessage = "\${selected.size} aplikasi ditambahkan ke Vault."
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
                    onAutoLockChange = { scope.launch { preferences.setAutoLock(it) } },
                    onTimeoutChange = { scope.launch { preferences.setTimeout(it) } },
                    onTransparencyChange = { scope.launch { preferences.setTransparency(it) } },
                    onHideIconChange = {
                        hiderManager.setLauncherIconHidden(it)
                        scope.launch { preferences.setHideIcon(it) }
                    }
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
                            navController.navigate("success") { popUpTo("settings") }
                            true
                        } else false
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
                        navController.navigate("home") {
                            popUpTo("home") { inclusive = true }
                        }
                    }
                )
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/id/privatvn/app/ui/screens/PinScreen.kt',
    language: 'kotlin',
    group: 'Layar Compose',
    description: 'Layar PIN 5 titik dengan keypad bulat kaca transparan 1-9, 0 & Fingerprint',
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
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Backspace
import androidx.compose.material.icons.filled.Fingerprint
import androidx.compose.material3.Icon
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
            .padding(horizontal = 24.dp, vertical = 48.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            PadlockShieldLogo(size = 82.dp)
            Spacer(Modifier.height(14.dp))
            Text(mode.title, color = Color.White, fontSize = 24.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(6.dp))
            Text(appName, color = Color(0xCCFFFFFF), fontSize = 13.sp)
            Spacer(Modifier.height(24.dp))

            // 5 titik indikator PIN
            Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                repeat(5) { idx ->
                    val filled = idx < digits.length
                    Box(
                        modifier = Modifier
                            .size(16.dp)
                            .clip(CircleShape)
                            .background(if (filled) Color.White else Color.White.copy(alpha = 0.14f))
                            .border(2.dp, Color.White.copy(alpha = if (filled) 1f else 0.65f), CircleShape)
                    )
                }
            }

            Spacer(Modifier.height(12.dp))
            Text(
                text = errorText ?: "",
                color = Color(0xFFFDE68A),
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold
            )
        }

        val rows = listOf(
            listOf("1", "2", "3"),
            listOf("4", "5", "6"),
            listOf("7", "8", "9")
        )

        Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
            rows.forEach { row ->
                Row(horizontalArrangement = Arrangement.spacedBy(20.dp)) {
                    row.forEach { key ->
                        GlassKeypadButton(label = key) {
                            if (digits.length < 5) {
                                errorText = null
                                digits += key
                                if (digits.length == 5) {
                                    if (!onSubmit(digits)) {
                                        errorText = "PIN salah. Silakan coba lagi."
                                        digits = ""
                                    }
                                }
                            }
                        }
                    }
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(20.dp)) {
                if (mode == PinMode.UNLOCK && fingerprintEnabled) {
                    GlassIconKeypadButton(onClick = onFingerprintClick) {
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

                GlassKeypadButton(label = "0") {
                    if (digits.length < 5) {
                        errorText = null
                        digits += "0"
                        if (digits.length == 5 && !onSubmit(digits)) {
                            errorText = "PIN salah. Silakan coba lagi."
                            digits = ""
                        }
                    }
                }

                GlassIconKeypadButton(onClick = { if (digits.isNotEmpty()) digits = digits.dropLast(1) }) {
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
private fun GlassKeypadButton(label: String, onClick: () -> Unit) {
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .size(74.dp)
            .clip(CircleShape)
            .background(Color.White.copy(alpha = 0.20f))
            .border(1.dp, Color.White.copy(alpha = 0.52f), CircleShape)
            .clickable(onClick = onClick)
    ) {
        Text(label, color = Color.White, fontSize = 26.sp, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
private fun GlassIconKeypadButton(onClick: () -> Unit, content: @Composable () -> Unit) {
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .size(74.dp)
            .clip(CircleShape)
            .background(Color.White.copy(alpha = 0.16f))
            .border(1.dp, Color.White.copy(alpha = 0.44f), CircleShape)
            .clickable(onClick = onClick)
    ) {
        content()
    }
}
`,
  },
  {
    path: 'app/src/main/java/id/privatvn/app/ui/screens/CoreScreens.kt',
    language: 'kotlin',
    group: 'Layar Compose',
    description: 'SplashScreen, HomeScreen, HiddenAppsScreen, AddAppsScreen, SettingsScreen, dan SuccessScreen',
    content: `package id.privatvn.app.ui.screens

import androidx.compose.foundation.ExperimentalFoundationApi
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import id.privatvn.app.data.HiddenAppEntity
import id.privatvn.app.data.InstalledAppInfo
import id.privatvn.app.data.InstalledAppsRepository
import id.privatvn.app.data.LockTimeout
import id.privatvn.app.data.VaultPrefsState
import id.privatvn.app.ui.components.PadlockShieldLogo
import id.privatvn.app.ui.theme.AquaColors
import id.privatvn.app.ui.theme.glassCard
import kotlinx.coroutines.delay

@Composable
fun SplashScreen(appName: String, onFinished: () -> Unit) {
    LaunchedEffect(Unit) {
        delay(1800)
        onFinished()
    }
    Column(
        modifier = Modifier.fillMaxSize().padding(32.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Spacer(Modifier.height(40.dp))
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            PadlockShieldLogo(size = 148.dp)
            Spacer(Modifier.height(22.dp))
            Text(appName, color = Color.White, fontSize = 30.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = 4.sp)
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.padding(bottom = 36.dp)) {
            LinearProgressIndicator(
                modifier = Modifier.fillMaxWidth(0.7f).height(8.dp).clip(CircleShape),
                color = Color.White,
                trackColor = Color.White.copy(alpha = 0.25f)
            )
            Spacer(Modifier.height(10.dp))
            Text("Memuat aplikasi...", color = Color(0xE6FFFFFF), fontSize = 13.sp)
        }
    }
}

@Composable
fun HomeScreen(
    appName: String,
    hiddenCount: Int,
    hasPin: Boolean,
    transparency: Float,
    onHiddenApps: () -> Unit,
    onAddApps: () -> Unit,
    onSettings: () -> Unit
) {
    Column(modifier = Modifier.fillMaxSize().padding(horizontal = 20.dp, vertical = 38.dp)) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
            IconButton(onClick = onSettings, modifier = Modifier.glassCard(transparency, 99.dp)) {
                Icon(Icons.Default.Settings, contentDescription = "Pengaturan", tint = Color.White)
            }
        }
        Column(modifier = Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
            PadlockShieldLogo(size = 112.dp)
            Spacer(Modifier.height(12.dp))
            Text(appName, color = Color.White, fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = 3.sp)
            Text("App Hider & Vault • Sembunyikan Aplikasi dengan Aman", color = Color(0xDDF0F9FF), fontSize = 12.sp)
        }
        Spacer(Modifier.height(24.dp))
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .glassCard(transparency, 26.dp)
                .clickable(onClick = onHiddenApps)
                .padding(20.dp)
        ) {
            Column {
                Text("Aplikasi Disembunyikan", color = Color(0xDDFFFFFF), fontSize = 14.sp)
                Text("$hiddenCount", color = Color.White, fontSize = 36.sp, fontWeight = FontWeight.ExtraBold)
            }
        }
        Spacer(Modifier.height(14.dp))
        GlassActionButton("Hidden Apps", transparency, onHiddenApps)
        Spacer(Modifier.height(12.dp))
        GlassActionButton("Tambah Aplikasi", transparency, onAddApps)
        Spacer(Modifier.height(16.dp))
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(22.dp))
                .background(if (hasPin) AquaColors.EmeraldGlass else AquaColors.AmberGlass)
                .border(1.dp, Color.White.copy(alpha = 0.55f), RoundedCornerShape(22.dp))
                .clickable(onClick = onSettings)
                .padding(16.dp)
        ) {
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
    hiddenApps: List<HiddenAppEntity>,
    transparency: Float,
    onBack: () -> Unit,
    onLaunch: (HiddenAppEntity) -> Unit,
    onUnhide: (HiddenAppEntity) -> Unit,
    onOpenAll: () -> Unit
) {
    var query by remember { mutableStateOf("") }
    val filtered = hiddenApps.filter {
        it.appName.contains(query, ignoreCase = true) || it.packageName.contains(query, ignoreCase = true)
    }

    Column(modifier = Modifier.fillMaxSize().padding(20.dp)) {
        Text("Aplikasi Tersembunyi", color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(12.dp))
        OutlinedTextField(
            value = query,
            onValueChange = { query = it },
            placeholder = { Text("Cari aplikasi...", color = Color(0xBBFFFFFF)) },
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(Modifier.height(14.dp))
        LazyVerticalGrid(
            columns = GridCells.Fixed(3),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.weight(1f)
        ) {
            items(filtered, key = { it.packageName }) { app ->
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier
                        .glassCard(transparency, 20.dp)
                        .combinedClickable(
                            onClick = { onLaunch(app) },
                            onLongClick = { onUnhide(app) }
                        )
                        .padding(12.dp)
                ) {
                    Text(app.appName.take(12), color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                }
            }
        }
        Spacer(Modifier.height(12.dp))
        GlassActionButton("Buka Semua", transparency, onOpenAll)
    }
}

@Composable
fun AddAppsScreen(
    alreadyHidden: Set<String>,
    transparency: Float,
    onBack: () -> Unit,
    onAddSelected: (List<InstalledAppInfo>) -> Unit
) {
    val context = LocalContext.current
    var apps by remember { mutableStateOf<List<InstalledAppInfo>>(emptyList()) }
    var selected by remember { mutableStateOf<Set<String>>(emptySet()) }

    LaunchedEffect(Unit) {
        apps = InstalledAppsRepository(context)
            .loadLaunchableApps()
            .filterNot { it.packageName in alreadyHidden }
    }

    Column(modifier = Modifier.fillMaxSize().padding(20.dp)) {
        Text("Tambah Aplikasi", color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(12.dp))
        LazyColumn(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            items(apps, key = { it.packageName }) { app ->
                val checked = app.packageName in selected
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .glassCard(transparency, 20.dp)
                        .clickable {
                            selected = if (checked) selected - app.packageName else selected + app.packageName
                        }
                        .padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(app.appName, color = Color.White, fontWeight = FontWeight.SemiBold)
                        Text(app.packageName, color = Color(0xBBFFFFFF), fontSize = 11.sp)
                    }
                    Box(
                        modifier = Modifier
                            .size(26.dp)
                            .clip(CircleShape)
                            .background(if (checked) Color.White else Color.Transparent)
                            .border(2.dp, Color.White, CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        if (checked) Icon(Icons.Default.Check, null, tint = AquaColors.DeepSapphire, modifier = Modifier.size(16.dp))
                    }
                }
            }
        }
        Spacer(Modifier.height(12.dp))
        GlassActionButton("Tambah (\${selected.size})", transparency) {
            onAddSelected(apps.filter { it.packageName in selected })
        }
    }
}

@Composable
fun SettingsScreen(
    prefs: VaultPrefsState,
    onBack: () -> Unit,
    onCreatePin: () -> Unit,
    onChangePin: () -> Unit,
    onDeletePin: () -> Unit,
    onAutoLockChange: (Boolean) -> Unit,
    onTimeoutChange: (LockTimeout) -> Unit,
    onTransparencyChange: (Float) -> Unit,
    onHideIconChange: (Boolean) -> Unit
) {
    Column(modifier = Modifier.fillMaxSize().padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("Pengaturan", color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Bold)
        GlassActionButton(if (prefs.hasPin) "Ubah PIN" else "Buat PIN", prefs.transparency, if (prefs.hasPin) onChangePin else onCreatePin)
        if (prefs.hasPin) GlassActionButton("Hapus PIN", prefs.transparency, onDeletePin)

        Row(
            modifier = Modifier.fillMaxWidth().glassCard(prefs.transparency, 20.dp).padding(16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Kunci Otomatis", color = Color.White, fontWeight = FontWeight.SemiBold)
            Switch(checked = prefs.autoLock, onCheckedChange = onAutoLockChange)
        }

        Column(modifier = Modifier.fillMaxWidth().glassCard(prefs.transparency, 20.dp).padding(16.dp)) {
            Text("Efek Transparansi: \${(prefs.transparency * 100).toInt()}%", color = Color.White, fontWeight = FontWeight.SemiBold)
            Slider(value = prefs.transparency, onValueChange = onTransparencyChange, valueRange = 0.25f..1f)
        }

        Row(
            modifier = Modifier.fillMaxWidth().glassCard(prefs.transparency, 20.dp).padding(16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Sembunyikan Ikon", color = Color.White, fontWeight = FontWeight.SemiBold)
            Switch(checked = prefs.hideIcon, onCheckedChange = onHideIconChange)
        }
    }
}

@Composable
fun SuccessScreen(message: String, onOk: () -> Unit) {
    Column(
        modifier = Modifier.fillMaxSize().padding(32.dp),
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
                    .background(Color.White.copy(alpha = 0.20f))
                    .border(1.5.dp, Color.White.copy(alpha = 0.72f), CircleShape)
            ) {
                Icon(Icons.Default.Check, contentDescription = null, tint = Color.White, modifier = Modifier.size(72.dp))
            }
            Spacer(Modifier.height(28.dp))
            Text("Berhasil!", color = Color.White, fontSize = 30.sp, fontWeight = FontWeight.ExtraBold)
            Spacer(Modifier.height(10.dp))
            Text(message, color = Color(0xE6FFFFFF), fontSize = 15.sp)
        }
        GlassActionButton("OK", 0.85f, onOk)
    }
}

@Composable
private fun GlassActionButton(label: String, transparency: Float, onClick: () -> Unit) {
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .fillMaxWidth()
            .height(54.dp)
            .glassCard(transparency, 22.dp, borderAlpha = 0.56f)
            .clickable(onClick = onClick)
    ) {
        Text(label, color = Color.White, fontSize = 15.sp, fontWeight = FontWeight.Bold)
    }
}
`,
  },
  {
    path: 'README_SETUP_ANDROID.md',
    language: 'markdown',
    group: 'Konfigurasi & Manifest',
    description: 'Panduan membuka di Android Studio & mengaktifkan Device Owner via ADB',
    content: `# PRIVAT VN — Proyek Android Native (Kotlin + Jetpack Compose)

## Fitur Utama
- **Alur Kunci Aman**: Saat aplikasi pertama dibuka, TIDAK meminta PIN (langsung Splash → Beranda dengan banner peringatan). PIN hanya dibuat manual di **Pengaturan > Keamanan > Buat PIN**.
- **Penyimpanan Aman**: PIN di-hash memakai **SHA-256 + random salt** (DataStore Preferences) dan dibandingkan secara *constant-time*.
- **Daftar Aplikasi Asli**: Menggunakan izin \`QUERY_ALL_PACKAGES\` dan \`PackageManager.queryIntentActivities\`.
- **Biometrik**: Mendukung Sidik Jari melalui AndroidX \`BiometricPrompt\`.
- **Mode Normal & Device Owner**:
  - **Mode Normal** (tanpa Root): aplikasi disimpan di Vault Room Database & dibuka dari dalam PRIVAT VN, dengan panduan sembunyikan ikon manual di launcher.
  - **Mode Device Owner** (opsional): memakai \`DevicePolicyManager.setApplicationHidden()\` nyata.

## Aktivasi Mode Device Owner (Opsional via ADB)
Pastikan perangkat tidak memiliki akun Google aktif sementara saat menjalankan perintah:
\`\`\`bash
adb shell dpm set-device-owner id.privatvn.app/.security.PrivatDeviceAdminReceiver
\`\`\`

## Cara Build
1. Ekstrak seluruh file proyek ke satu folder (mis. \`PRIVATVN/\`).
2. Buka folder di **Android Studio Ladybug / Meerkat** (JDK 17).
3. Klik **Sync Project with Gradle Files**.
4. Jalankan ke perangkat Android (minSdk 26 / Android 8.0+).
`,
  },
];
