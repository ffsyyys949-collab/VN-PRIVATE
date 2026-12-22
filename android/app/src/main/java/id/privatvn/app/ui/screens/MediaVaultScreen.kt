package id.privatvn.app.ui.screens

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
                statusNotice = "${imported.size} file diamankan ke brankas."
                when (val delRes = mediaVault.tryDeleteOriginals(uris)) {
                    is DeleteOriginalResult.NeedsUserConfirmation -> {
                        deleteOriginalLauncher.launch(
                            IntentSenderRequest.Builder(delRes.intentSender).build()
                        )
                    }
                    is DeleteOriginalResult.Deleted -> {
                        statusNotice = "${imported.size} file disembunyikan & dihapus dari Galeri."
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
                        "${tab.label} ($count)",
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
                        statusNotice = "${record.displayName} dikembalikan ke Galeri."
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
            text = { Text("${target.displayName} akan dihapus permanen dari brankas dan tidak bisa dikembalikan.") },
            confirmButton = {
                TextButton(onClick = {
                    scope.launch {
                        mediaVault.deletePermanently(target)
                        store.removeMediaItem(target.id)
                        confirmDeleteItem = null
                        activeItem = null
                        statusNotice = "${target.displayName} dihapus permanen."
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
                        "${record.mediaType.label} · ${formatFileSize(record.sizeBytes)}",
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
