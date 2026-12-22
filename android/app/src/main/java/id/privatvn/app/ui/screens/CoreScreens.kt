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
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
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
                .background(Color.White.copy(alpha = 0.25f))
                .border(1.dp, Color.White.copy(alpha = 0.45f), RoundedCornerShape(14.dp))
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
private fun GlassSearchBar(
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
            .glassCard(transparency, 16.dp)
            .padding(horizontal = 14.dp)
    ) {
        Icon(Icons.Default.Search, contentDescription = null, tint = Color(0xCCFFFFFF), modifier = Modifier.size(18.dp))
        Spacer(Modifier.width(10.dp))
        Box(modifier = Modifier.weight(1f)) {
            if (query.isEmpty()) {
                Text(placeholder, color = Color(0xB3FFFFFF), fontSize = 14.sp)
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
    LaunchedEffect(Unit) {
        delay(1800)
        onFinished()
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
            Text("App Hider & Vault", color = Color(0xDDF0F9FF), fontSize = 14.sp)
        }
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.padding(bottom = 36.dp)
        ) {
            LinearProgressIndicator(
                modifier = Modifier
                    .fillMaxWidth(0.72f)
                    .height(8.dp)
                    .clip(CircleShape),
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
            horizontalArrangement = Arrangement.End
        ) {
            IconButton(
                onClick = onSettings,
                modifier = Modifier
                    .size(44.dp)
                    .glassCard(transparency, 99.dp)
            ) {
                Icon(Icons.Default.Settings, contentDescription = "Pengaturan", tint = Color.White)
            }
        }
        Spacer(Modifier.height(6.dp))
        Column(
            modifier = Modifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            PadlockShieldLogo(size = 114.dp)
            Spacer(Modifier.height(12.dp))
            Text(
                appName,
                color = Color.White,
                fontSize = 28.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = 3.sp
            )
            Spacer(Modifier.height(4.dp))
            Text("App Hider & Vault", color = Color(0xE6F0F9FF), fontSize = 13.sp, fontWeight = FontWeight.Medium)
            Text("Sembunyikan Aplikasi dengan Aman", color = Color(0xCCF0F9FF), fontSize = 12.sp)
        }
        Spacer(Modifier.height(24.dp))

        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier
                .fillMaxWidth()
                .glassCard(transparency, 26.dp)
                .clickable(onClick = onHiddenApps)
                .padding(horizontal = 22.dp, vertical = 20.dp)
        ) {
            Column {
                Text("Aplikasi Disembunyikan", color = Color(0xDDFFFFFF), fontSize = 14.sp)
                Spacer(Modifier.height(2.dp))
                Text("$hiddenCount", color = Color.White, fontSize = 36.sp, fontWeight = FontWeight.ExtraBold)
            }
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(54.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .background(Color.White.copy(alpha = 0.16f))
                    .border(1.dp, Color.White.copy(alpha = 0.35f), RoundedCornerShape(16.dp))
            ) {
                Icon(Icons.Default.VisibilityOff, contentDescription = null, tint = Color.White)
            }
        }

        Spacer(Modifier.height(14.dp))
        GlassActionButton("Hidden Apps", transparency, onHiddenApps)
        Spacer(Modifier.height(12.dp))
        GlassActionButton("Tambah Aplikasi", transparency, onAddApps)
        Spacer(Modifier.height(16.dp))

        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(22.dp))
                .background(if (hasPin) AquaColors.EmeraldGlass else AquaColors.AmberGlass)
                .border(1.dp, Color.White.copy(alpha = 0.60f), RoundedCornerShape(22.dp))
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
    hiddenApps: List<HiddenAppEntity>,
    transparency: Float,
    onBack: () -> Unit,
    onAddClick: () -> Unit,
    onLaunch: (HiddenAppEntity) -> Unit,
    onUnhide: (HiddenAppEntity) -> Unit,
    onOpenAll: () -> Unit
) {
    val context = LocalContext.current
    val repo = remember { InstalledAppsRepository(context) }
    var query by remember { mutableStateOf("") }
    var menuApp by remember { mutableStateOf<HiddenAppEntity?>(null) }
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
            IconButton(onClick = onBack, modifier = Modifier.size(44.dp).glassCard(transparency, 99.dp)) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Kembali", tint = Color.White)
            }
            Text("Aplikasi Tersembunyi", color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.Bold)
            IconButton(onClick = onAddClick, modifier = Modifier.size(44.dp).glassCard(transparency, 99.dp)) {
                Icon(Icons.Default.Add, contentDescription = "Tambah", tint = Color.White)
            }
        }
        Spacer(Modifier.height(14.dp))
        GlassSearchBar(query, "Cari aplikasi...", transparency) { query = it }
        Spacer(Modifier.height(8.dp))
        Text(
            "Ketuk untuk membuka · Tekan lama untuk keluarkan",
            color = Color(0xCCF0F9FF),
            fontSize = 11.5.sp
        )
        Spacer(Modifier.height(12.dp))

        LazyVerticalGrid(
            columns = GridCells.Fixed(3),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.weight(1f)
        ) {
            items(filtered, key = { it.packageName }) { app ->
                val icon = remember(app.packageName) { repo.loadIcon(app.packageName) }
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier
                        .glassCard(transparency, 20.dp)
                        .combinedClickable(
                            onClick = { onLaunch(app) },
                            onLongClick = { menuApp = app }
                        )
                        .padding(12.dp)
                ) {
                    AppDrawableIcon(icon, app.appName, size = 50.dp)
                    Spacer(Modifier.height(8.dp))
                    Text(
                        app.appName,
                        color = Color.White,
                        fontSize = 11.5.sp,
                        fontWeight = FontWeight.SemiBold,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
        }

        Spacer(Modifier.height(12.dp))
        GlassActionButton("Buka Semua", transparency, onOpenAll)
    }

    menuApp?.let { target ->
        AlertDialog(
            onDismissRequest = { menuApp = null },
            title = { Text(target.appName) },
            text = { Text(target.packageName) },
            confirmButton = {
                TextButton(onClick = {
                    menuApp = null
                    onUnhide(target)
                }) { Text("Keluarkan") }
            },
            dismissButton = {
                TextButton(onClick = {
                    menuApp = null
                    onLaunch(target)
                }) { Text("Buka") }
            }
        )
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
            IconButton(onClick = onBack, modifier = Modifier.size(44.dp).glassCard(transparency, 99.dp)) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Kembali", tint = Color.White)
            }
            Text("Tambah Aplikasi", color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.size(44.dp))
        }
        Spacer(Modifier.height(14.dp))
        GlassSearchBar(query, "Cari nama atau package...", transparency) { query = it }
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
                        .glassCard(transparency, 20.dp, borderAlpha = if (checked) 0.9f else 0.42f)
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
                        Text(app.packageName, color = Color(0xCCF0F9FF), fontSize = 11.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                    Spacer(Modifier.width(10.dp))
                    Box(
                        modifier = Modifier
                            .size(26.dp)
                            .clip(CircleShape)
                            .background(if (checked) Color.White else Color.Transparent)
                            .border(2.dp, Color.White, CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        if (checked) {
                            Icon(Icons.Default.Check, null, tint = AquaColors.DeepSapphire, modifier = Modifier.size(16.dp))
                        }
                    }
                }
            }
        }
        Spacer(Modifier.height(12.dp))
        GlassActionButton("Tambah (${selected.size})", transparency) {
            if (selected.isNotEmpty()) {
                onAddSelected(apps.filter { it.packageName in selected })
            }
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
    onFingerprintChange: (Boolean) -> Unit,
    onAutoLockChange: (Boolean) -> Unit,
    onTimeoutChange: (LockTimeout) -> Unit,
    onTransparencyChange: (Float) -> Unit,
    onHideIconChange: (Boolean) -> Unit,
    onAppNameChange: (String) -> Unit,
    onDeviceOwnerChange: (Boolean) -> Unit
) {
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
            IconButton(onClick = onBack, modifier = Modifier.size(44.dp).glassCard(prefs.transparency, 99.dp)) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Kembali", tint = Color.White)
            }
            Text("Pengaturan", color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.size(44.dp))
        }

        Text("Keamanan", color = Color(0xDDF0F9FF), fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
        GlassActionButton(
            label = if (prefs.hasPin) "Ubah PIN" else "Buat PIN",
            transparency = prefs.transparency,
            onClick = if (prefs.hasPin) onChangePin else onCreatePin
        )
        if (prefs.hasPin) {
            GlassActionButton("Hapus PIN", prefs.transparency, onDeletePin)
        }
        SettingSwitchRow("Sidik Jari", prefs.fingerprintEnabled, prefs.transparency, onFingerprintChange)
        SettingSwitchRow("Kunci Otomatis", prefs.autoLock, prefs.transparency, onAutoLockChange)

        Column(modifier = Modifier.fillMaxWidth().glassCard(prefs.transparency, 20.dp).padding(16.dp)) {
            Text("Timeout Kunci", color = Color.White, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
            Spacer(Modifier.height(10.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                LockTimeout.entries.forEach { opt ->
                    val active = prefs.timeout == opt
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .weight(1f)
                            .height(38.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(if (active) Color.White else Color.White.copy(alpha = 0.14f))
                            .clickable { onTimeoutChange(opt) }
                    ) {
                        Text(
                            opt.label,
                            color = if (active) AquaColors.DeepSapphire else Color.White,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }

        Text("Tampilan", color = Color(0xDDF0F9FF), fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
        Column(modifier = Modifier.fillMaxWidth().glassCard(prefs.transparency, 20.dp).padding(16.dp)) {
            Text(
                "Efek Transparansi: ${(prefs.transparency * 100).toInt()}%",
                color = Color.White,
                fontWeight = FontWeight.SemiBold,
                fontSize = 14.sp
            )
            Slider(
                value = prefs.transparency,
                onValueChange = onTransparencyChange,
                valueRange = 0.25f..1f,
                colors = SliderDefaults.colors(
                    thumbColor = Color.White,
                    activeTrackColor = Color.White
                )
            )
        }

        Text("Aplikasi", color = Color(0xDDF0F9FF), fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
        SettingSwitchRow("Sembunyikan Ikon", prefs.hideIcon, prefs.transparency, onHideIconChange)
        SettingSwitchRow("Mode Device Owner", prefs.deviceOwnerMode, prefs.transparency, onDeviceOwnerChange)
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
            .glassCard(transparency, 20.dp)
            .padding(horizontal = 16.dp, vertical = 10.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(title, color = Color.White, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
        Switch(checked = checked, onCheckedChange = onCheckedChange)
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
