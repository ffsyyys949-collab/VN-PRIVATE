package id.privatvn.app.data

import android.app.RecoverableSecurityException
import android.content.ContentValues
import android.content.Context
import android.content.IntentSender
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.provider.OpenableColumns
import android.webkit.MimeTypeMap
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File
import java.io.FileOutputStream
import java.util.UUID

sealed interface DeleteOriginalResult {
    data object Deleted : DeleteOriginalResult
    data class NeedsUserConfirmation(val intentSender: IntentSender) : DeleteOriginalResult
    data object Skipped : DeleteOriginalResult
}

class MediaVaultManager(private val context: Context) {

    private val vaultDir: File by lazy {
        File(context.filesDir, "media_vault").apply {
            if (!exists()) mkdirs()
            val noMedia = File(this, ".nomedia")
            if (!noMedia.exists()) runCatching { noMedia.createNewFile() }
        }
    }

    fun getPrivateFile(record: MediaVaultRecord): File = File(vaultDir, record.fileName)

    suspend fun importMediaUris(uris: List<Uri>): List<MediaVaultRecord> =
        withContext(Dispatchers.IO) {
            val resolver = context.contentResolver
            val imported = mutableListOf<MediaVaultRecord>()

            uris.forEach { uri ->
                val mime = resolver.getType(uri) ?: "application/octet-stream"
                val isVideo = mime.startsWith("video/")
                val mediaType = if (isVideo) MediaType.VIDEO else MediaType.PHOTO
                val displayName = queryDisplayName(uri) ?: if (isVideo) "video.mp4" else "foto.jpg"
                val ext = MimeTypeMap.getSingleton().getExtensionFromMimeType(mime)
                    ?: displayName.substringAfterLast('.', if (isVideo) "mp4" else "jpg")
                val id = UUID.randomUUID().toString()
                val storedName = "$id.$ext"
                val outFile = File(vaultDir, storedName)

                val copied = runCatching {
                    resolver.openInputStream(uri)?.use { input ->
                        FileOutputStream(outFile).use { output ->
                            input.copyTo(output, bufferSize = 16 * 1024)
                        }
                    }
                    outFile.exists() && outFile.length() > 0L
                }.getOrDefault(false)

                if (copied) {
                    imported.add(
                        MediaVaultRecord(
                            id = id,
                            fileName = storedName,
                            displayName = displayName,
                            mimeType = if (mime == "application/octet-stream") {
                                if (isVideo) "video/mp4" else "image/jpeg"
                            } else mime,
                            mediaType = mediaType,
                            sizeBytes = outFile.length()
                        )
                    )
                } else {
                    outFile.delete()
                }
            }
            imported
        }

    fun tryDeleteOriginals(uris: List<Uri>): DeleteOriginalResult {
        if (uris.isEmpty()) return DeleteOriginalResult.Skipped
        val resolver = context.contentResolver

        // Android 11+ can request batch deletion directly from MediaStore
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            val mediaStoreUris = uris.filter { it.scheme == "content" && it.authority == MediaStore.AUTHORITY }
            if (mediaStoreUris.isNotEmpty()) {
                return runCatching {
                    val pi = MediaStore.createDeleteRequest(resolver, mediaStoreUris)
                    DeleteOriginalResult.NeedsUserConfirmation(pi.intentSender)
                }.getOrDefault(DeleteOriginalResult.Skipped)
            }
        }

        // Direct delete fallback (Android 8-10 or document providers supporting delete)
        var anyDeleted = false
        uris.forEach { uri ->
            try {
                if (resolver.delete(uri, null, null) > 0) {
                    anyDeleted = true
                }
            } catch (e: SecurityException) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && e is RecoverableSecurityException) {
                    return DeleteOriginalResult.NeedsUserConfirmation(
                        e.userAction.actionIntent.intentSender
                    )
                }
            } catch (_: Exception) {
                // Document provider does not permit deleting original
            }
        }
        return if (anyDeleted) DeleteOriginalResult.Deleted else DeleteOriginalResult.Skipped
    }

    suspend fun restoreToGallery(record: MediaVaultRecord): Boolean = withContext(Dispatchers.IO) {
        val source = getPrivateFile(record)
        if (!source.exists()) return@withContext false

        val resolver = context.contentResolver
        val isVideo = record.mediaType == MediaType.VIDEO
        val collection = if (isVideo) {
            MediaStore.Video.Media.EXTERNAL_CONTENT_URI
        } else {
            MediaStore.Images.Media.EXTERNAL_CONTENT_URI
        }

        val values = ContentValues().apply {
            put(MediaStore.MediaColumns.DISPLAY_NAME, record.displayName)
            put(MediaStore.MediaColumns.MIME_TYPE, record.mimeType)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val baseDir = if (isVideo) Environment.DIRECTORY_MOVIES else Environment.DIRECTORY_PICTURES
                put(MediaStore.MediaColumns.RELATIVE_PATH, "$baseDir/PRIVAT VN")
                put(MediaStore.MediaColumns.IS_PENDING, 1)
            }
        }

        val destUri = resolver.insert(collection, values) ?: return@withContext false
        val ok = runCatching {
            resolver.openOutputStream(destUri)?.use { output ->
                source.inputStream().use { input ->
                    input.copyTo(output, bufferSize = 16 * 1024)
                }
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                values.clear()
                values.put(MediaStore.MediaColumns.IS_PENDING, 0)
                resolver.update(destUri, values, null, null)
            }
            source.delete()
            true
        }.getOrDefault(false)

        if (!ok) {
            runCatching { resolver.delete(destUri, null, null) }
        }
        ok
    }

    suspend fun deletePermanently(record: MediaVaultRecord) = withContext(Dispatchers.IO) {
        runCatching { getPrivateFile(record).delete() }
    }

    suspend fun loadThumbnail(record: MediaVaultRecord, maxPx: Int = 320): Bitmap? =
        withContext(Dispatchers.IO) {
            val file = getPrivateFile(record)
            if (!file.exists()) return@withContext null

            if (record.mediaType == MediaType.VIDEO) {
                runCatching {
                    val retriever = MediaMetadataRetriever()
                    try {
                        retriever.setDataSource(file.absolutePath)
                        retriever.getFrameAtTime(1_000_000L, MediaMetadataRetriever.OPTION_CLOSEST_SYNC)
                    } finally {
                        retriever.release()
                    }
                }.getOrNull()
            } else {
                decodeSampledBitmap(file, maxPx)
            }
        }

    suspend fun loadFullImage(record: MediaVaultRecord, maxPx: Int = 1440): Bitmap? =
        withContext(Dispatchers.IO) {
            val file = getPrivateFile(record)
            if (!file.exists() || record.mediaType != MediaType.PHOTO) return@withContext null
            decodeSampledBitmap(file, maxPx)
        }

    private fun decodeSampledBitmap(file: File, reqSize: Int): Bitmap? = runCatching {
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeFile(file.absolutePath, bounds)
        var sample = 1
        val maxDim = maxOf(bounds.outWidth, bounds.outHeight)
        while (maxDim / sample > reqSize) {
            sample *= 2
        }
        val opts = BitmapFactory.Options().apply { inSampleSize = sample }
        BitmapFactory.decodeFile(file.absolutePath, opts)
    }.getOrNull()

    private fun queryDisplayName(uri: Uri): String? = runCatching {
        context.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)
            ?.use { cursor ->
                if (cursor.moveToFirst()) cursor.getString(0) else null
            }
    }.getOrNull()
}
