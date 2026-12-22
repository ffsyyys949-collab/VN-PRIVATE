package id.privatvn.app.data

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.floatPreferencesKey
import androidx.datastore.preferences.core.longPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import org.json.JSONArray
import org.json.JSONObject

private val Context.vaultDataStore by preferencesDataStore(name = "privat_vn_vault")

enum class LockTimeout(val label: String, val durationMs: Long) {
    IMMEDIATE("Langsung", 0L),
    ONE_MINUTE("1 Menit", 60_000L),
    FIVE_MINUTES("5 Menit", 300_000L)
}

enum class DarkThemeVariant(val label: String) {
    OBSIDIAN("Hitam"),
    GRAPHITE("Grafit"),
    CHARCOAL("Arang")
}

enum class MediaType(val label: String) {
    PHOTO("Foto"),
    VIDEO("Video")
}

data class HiddenAppRecord(
    val packageName: String,
    val appName: String,
    val hideMethod: String = "VAULT_ONLY",
    val addedAt: Long = System.currentTimeMillis()
)

data class MediaVaultRecord(
    val id: String,
    val fileName: String,
    val displayName: String,
    val mimeType: String,
    val mediaType: MediaType,
    val sizeBytes: Long,
    val addedAt: Long = System.currentTimeMillis()
)

data class VaultState(
    val pinHash: String? = null,
    val pinSalt: String? = null,
    val autoLock: Boolean = true,
    val timeout: LockTimeout = LockTimeout.IMMEDIATE,
    val fingerprintEnabled: Boolean = true,
    val themeVariant: DarkThemeVariant = DarkThemeVariant.OBSIDIAN,
    val transparency: Float = 0.80f,
    val hideIcon: Boolean = false,
    val appName: String = "PRIVAT VN",
    val deviceOwnerMode: Boolean = true,
    val autoRehideOnReturn: Boolean = true,
    val pendingRehidePkg: String? = null,
    val lastBackgroundAt: Long = 0L,
    val hiddenApps: List<HiddenAppRecord> = emptyList(),
    val mediaItems: List<MediaVaultRecord> = emptyList()
) {
    val hasPin: Boolean get() = !pinHash.isNullOrBlank() && !pinSalt.isNullOrBlank()
    val photoCount: Int get() = mediaItems.count { it.mediaType == MediaType.PHOTO }
    val videoCount: Int get() = mediaItems.count { it.mediaType == MediaType.VIDEO }
}

class VaultStore(private val context: Context) {

    private object Keys {
        val PIN_HASH = stringPreferencesKey("pin_hash")
        val PIN_SALT = stringPreferencesKey("pin_salt")
        val AUTO_LOCK = booleanPreferencesKey("auto_lock")
        val TIMEOUT = stringPreferencesKey("lock_timeout")
        val FINGERPRINT = booleanPreferencesKey("fingerprint_enabled")
        val THEME = stringPreferencesKey("theme_variant")
        val TRANSPARENCY = floatPreferencesKey("glass_transparency")
        val HIDE_ICON = booleanPreferencesKey("hide_launcher_icon")
        val APP_NAME = stringPreferencesKey("app_display_name")
        val DEVICE_OWNER = booleanPreferencesKey("device_owner_mode")
        val AUTO_REHIDE = booleanPreferencesKey("auto_rehide_on_return")
        val PENDING_REHIDE = stringPreferencesKey("pending_rehide_pkg")
        val LAST_BG = longPreferencesKey("last_background_at")
        val HIDDEN_JSON = stringPreferencesKey("hidden_apps_json")
        val MEDIA_JSON = stringPreferencesKey("media_vault_json")
    }

    val state: Flow<VaultState> = context.vaultDataStore.data.map { prefs ->
        val timeoutName = prefs[Keys.TIMEOUT] ?: LockTimeout.IMMEDIATE.name
        val themeName = prefs[Keys.THEME] ?: DarkThemeVariant.OBSIDIAN.name
        VaultState(
            pinHash = prefs[Keys.PIN_HASH],
            pinSalt = prefs[Keys.PIN_SALT],
            autoLock = prefs[Keys.AUTO_LOCK] ?: true,
            timeout = runCatching { LockTimeout.valueOf(timeoutName) }
                .getOrDefault(LockTimeout.IMMEDIATE),
            fingerprintEnabled = prefs[Keys.FINGERPRINT] ?: true,
            themeVariant = runCatching { DarkThemeVariant.valueOf(themeName) }
                .getOrDefault(DarkThemeVariant.OBSIDIAN),
            transparency = prefs[Keys.TRANSPARENCY] ?: 0.80f,
            hideIcon = prefs[Keys.HIDE_ICON] ?: false,
            appName = prefs[Keys.APP_NAME] ?: "PRIVAT VN",
            deviceOwnerMode = prefs[Keys.DEVICE_OWNER] ?: true,
            autoRehideOnReturn = prefs[Keys.AUTO_REHIDE] ?: true,
            pendingRehidePkg = prefs[Keys.PENDING_REHIDE],
            lastBackgroundAt = prefs[Keys.LAST_BG] ?: 0L,
            hiddenApps = decodeHiddenApps(prefs[Keys.HIDDEN_JSON]),
            mediaItems = decodeMediaItems(prefs[Keys.MEDIA_JSON])
        )
    }

    suspend fun savePinHash(hash: String, salt: String) {
        context.vaultDataStore.edit {
            it[Keys.PIN_HASH] = hash
            it[Keys.PIN_SALT] = salt
        }
    }

    suspend fun clearPin() {
        context.vaultDataStore.edit {
            it.remove(Keys.PIN_HASH)
            it.remove(Keys.PIN_SALT)
        }
    }

    suspend fun setAutoLock(enabled: Boolean) {
        context.vaultDataStore.edit { it[Keys.AUTO_LOCK] = enabled }
    }

    suspend fun setTimeout(timeout: LockTimeout) {
        context.vaultDataStore.edit { it[Keys.TIMEOUT] = timeout.name }
    }

    suspend fun setFingerprintEnabled(enabled: Boolean) {
        context.vaultDataStore.edit { it[Keys.FINGERPRINT] = enabled }
    }

    suspend fun setThemeVariant(variant: DarkThemeVariant) {
        context.vaultDataStore.edit { it[Keys.THEME] = variant.name }
    }

    suspend fun setTransparency(value: Float) {
        context.vaultDataStore.edit { it[Keys.TRANSPARENCY] = value.coerceIn(0.25f, 1f) }
    }

    suspend fun setHideIcon(hidden: Boolean) {
        context.vaultDataStore.edit { it[Keys.HIDE_ICON] = hidden }
    }

    suspend fun setAppName(name: String) {
        context.vaultDataStore.edit { it[Keys.APP_NAME] = name.trim().ifBlank { "PRIVAT VN" } }
    }

    suspend fun setDeviceOwnerMode(enabled: Boolean) {
        context.vaultDataStore.edit { it[Keys.DEVICE_OWNER] = enabled }
    }

    suspend fun setAutoRehideOnReturn(enabled: Boolean) {
        context.vaultDataStore.edit { it[Keys.AUTO_REHIDE] = enabled }
    }

    suspend fun setPendingRehidePackage(pkg: String?) {
        context.vaultDataStore.edit {
            if (pkg.isNullOrBlank()) it.remove(Keys.PENDING_REHIDE)
            else it[Keys.PENDING_REHIDE] = pkg
        }
    }

    suspend fun recordBackgroundTime(timestamp: Long) {
        context.vaultDataStore.edit { it[Keys.LAST_BG] = timestamp }
    }

    suspend fun addHiddenApps(newApps: List<HiddenAppRecord>) {
        context.vaultDataStore.edit { prefs ->
            val current = decodeHiddenApps(prefs[Keys.HIDDEN_JSON]).toMutableList()
            val byPkg = current.associateBy { it.packageName }.toMutableMap()
            newApps.forEach { app ->
                byPkg[app.packageName] = app
            }
            prefs[Keys.HIDDEN_JSON] = encodeHiddenApps(byPkg.values.sortedByDescending { it.addedAt })
        }
    }

    suspend fun updateAppHideMethod(packageName: String, method: String) {
        context.vaultDataStore.edit { prefs ->
            val updated = decodeHiddenApps(prefs[Keys.HIDDEN_JSON]).map {
                if (it.packageName == packageName) it.copy(hideMethod = method) else it
            }
            prefs[Keys.HIDDEN_JSON] = encodeHiddenApps(updated)
        }
    }

    suspend fun removeHiddenApp(packageName: String) {
        context.vaultDataStore.edit { prefs ->
            val updated = decodeHiddenApps(prefs[Keys.HIDDEN_JSON])
                .filterNot { it.packageName == packageName }
            prefs[Keys.HIDDEN_JSON] = encodeHiddenApps(updated)
        }
    }

    suspend fun clearHiddenApps() {
        context.vaultDataStore.edit { prefs ->
            prefs[Keys.HIDDEN_JSON] = "[]"
        }
    }

    suspend fun addMediaItems(items: List<MediaVaultRecord>) {
        context.vaultDataStore.edit { prefs ->
            val current = decodeMediaItems(prefs[Keys.MEDIA_JSON]).toMutableList()
            val existingIds = current.map { it.id }.toMutableSet()
            items.forEach { item ->
                if (existingIds.add(item.id)) {
                    current.add(0, item)
                }
            }
            prefs[Keys.MEDIA_JSON] = encodeMediaItems(current)
        }
    }

    suspend fun removeMediaItem(id: String) {
        context.vaultDataStore.edit { prefs ->
            val updated = decodeMediaItems(prefs[Keys.MEDIA_JSON]).filterNot { it.id == id }
            prefs[Keys.MEDIA_JSON] = encodeMediaItems(updated)
        }
    }

    private fun encodeHiddenApps(list: List<HiddenAppRecord>): String {
        val arr = JSONArray()
        list.forEach { item ->
            val obj = JSONObject()
            obj.put("packageName", item.packageName)
            obj.put("appName", item.appName)
            obj.put("hideMethod", item.hideMethod)
            obj.put("addedAt", item.addedAt)
            arr.put(obj)
        }
        return arr.toString()
    }

    private fun decodeHiddenApps(raw: String?): List<HiddenAppRecord> {
        if (raw.isNullOrBlank()) return emptyList()
        return runCatching {
            val arr = JSONArray(raw)
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    val pkg = obj.optString("packageName")
                    val name = obj.optString("appName")
                    if (pkg.isNotBlank()) {
                        add(
                            HiddenAppRecord(
                                packageName = pkg,
                                appName = name.ifBlank { pkg },
                                hideMethod = obj.optString("hideMethod", "VAULT_ONLY"),
                                addedAt = obj.optLong("addedAt", 0L)
                            )
                        )
                    }
                }
            }
        }.getOrDefault(emptyList())
    }

    private fun encodeMediaItems(list: List<MediaVaultRecord>): String {
        val arr = JSONArray()
        list.forEach { item ->
            val obj = JSONObject()
            obj.put("id", item.id)
            obj.put("fileName", item.fileName)
            obj.put("displayName", item.displayName)
            obj.put("mimeType", item.mimeType)
            obj.put("mediaType", item.mediaType.name)
            obj.put("sizeBytes", item.sizeBytes)
            obj.put("addedAt", item.addedAt)
            arr.put(obj)
        }
        return arr.toString()
    }

    private fun decodeMediaItems(raw: String?): List<MediaVaultRecord> {
        if (raw.isNullOrBlank()) return emptyList()
        return runCatching {
            val arr = JSONArray(raw)
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    val id = obj.optString("id")
                    val fileName = obj.optString("fileName")
                    if (id.isNotBlank() && fileName.isNotBlank()) {
                        val typeStr = obj.optString("mediaType", MediaType.PHOTO.name)
                        add(
                            MediaVaultRecord(
                                id = id,
                                fileName = fileName,
                                displayName = obj.optString("displayName", fileName),
                                mimeType = obj.optString("mimeType", "image/jpeg"),
                                mediaType = runCatching { MediaType.valueOf(typeStr) }
                                    .getOrDefault(MediaType.PHOTO),
                                sizeBytes = obj.optLong("sizeBytes", 0L),
                                addedAt = obj.optLong("addedAt", 0L)
                            )
                        )
                    }
                }
            }
        }.getOrDefault(emptyList())
    }
}
