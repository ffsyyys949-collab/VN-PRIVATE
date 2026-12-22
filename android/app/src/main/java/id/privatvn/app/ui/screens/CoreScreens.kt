package id.privatvn.app.ui.screens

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
        DarkActionButton("Tambah (${selected.size})", transparency, primary = true) {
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
                "Efek Transparansi: ${(state.transparency * 100).toInt()}%",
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
