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

data class HiddenAppRecord(
    val packageName: String,
    val appName: String,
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
    val deviceOwnerMode: Boolean = false,
    val lastBackgroundAt: Long = 0L,
    val hiddenApps: List<HiddenAppRecord> = emptyList()
) {
    val hasPin: Boolean get() = !pinHash.isNullOrBlank() && !pinSalt.isNullOrBlank()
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
        val LAST_BG = longPreferencesKey("last_background_at")
        val HIDDEN_JSON = stringPreferencesKey("hidden_apps_json")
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
            deviceOwnerMode = prefs[Keys.DEVICE_OWNER] ?: false,
            lastBackgroundAt = prefs[Keys.LAST_BG] ?: 0L,
            hiddenApps = decodeHiddenApps(prefs[Keys.HIDDEN_JSON])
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

    suspend fun recordBackgroundTime(timestamp: Long) {
        context.vaultDataStore.edit { it[Keys.LAST_BG] = timestamp }
    }

    suspend fun addHiddenApps(newApps: List<HiddenAppRecord>) {
        context.vaultDataStore.edit { prefs ->
            val current = decodeHiddenApps(prefs[Keys.HIDDEN_JSON]).toMutableList()
            val existingPkgs = current.map { it.packageName }.toMutableSet()
            newApps.forEach { app ->
                if (existingPkgs.add(app.packageName)) {
                    current.add(0, app)
                }
            }
            prefs[Keys.HIDDEN_JSON] = encodeHiddenApps(current)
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

    private fun encodeHiddenApps(list: List<HiddenAppRecord>): String {
        val arr = JSONArray()
        list.forEach { item ->
            val obj = JSONObject()
            obj.put("packageName", item.packageName)
            obj.put("appName", item.appName)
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
                                addedAt = obj.optLong("addedAt", 0L)
                            )
                        )
                    }
                }
            }
        }.getOrDefault(emptyList())
    }
}
