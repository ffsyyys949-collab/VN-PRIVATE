export interface KotlinProjectFile {
  path: string;
  group: string;
  description: string;
  content: string;
}

export const KOTLIN_CORE_FILES: KotlinProjectFile[] = [
  {
    path: "settings.gradle.kts",
    group: "Konfigurasi Gradle",
    description: "Konfigurasi root project dan repository Gradle",
    content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "PRIVATVN"
include(":app")
`,
  },
  {
    path: "build.gradle.kts",
    group: "Konfigurasi Gradle",
    description: "Plugin AGP 8.7.3, Kotlin 2.0.21 & Compose (tanpa KSP)",
    content: `plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
}
`,
  },
  {
    path: "gradle.properties",
    group: "Konfigurasi Gradle",
    description: "Pengaturan JVM, AndroidX, dan SDK 35",
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.nonTransitiveRClass=true
android.suppressUnsupportedCompileSdk=35
kotlin.code.style=official
`,
  },
  {
    path: "app/build.gradle.kts",
    group: "Konfigurasi Gradle",
    description: "Dependensi Compose BOM, DataStore, Biometric & Fragment-KTX",
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "id.privatvn.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "id.privatvn.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 2
        versionName = "2.0.0"

        vectorDrawables {
            useSupportLibrary = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        compose = true
    }
    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2024.10.01")
    implementation(composeBom)
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.datastore:datastore-preferences:1.1.1")
    implementation("androidx.biometric:biometric:1.1.0")
    implementation("androidx.fragment:fragment-ktx:1.8.5")
}
`,
  },
  {
    path: "app/proguard-rules.pro",
    group: "Konfigurasi Gradle",
    description: "Aturan ProGuard/R8 untuk build release",
    content: `# Keep DeviceAdminReceiver for Device Owner mode
-keep class id.privatvn.app.security.PrivatDeviceAdminReceiver { *; }
`,
  },
  {
    path: "app/src/main/AndroidManifest.xml",
    group: "Manifest & Resource",
    description: "Izin QUERY_ALL_PACKAGES, USE_BIOMETRIC, Device Admin & legacy storage",
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <uses-permission
        android:name="android.permission.QUERY_ALL_PACKAGES"
        tools:ignore="QueryAllPackagesPermission" />
    <uses-permission android:name="android.permission.USE_BIOMETRIC" />
    <uses-permission
        android:name="android.permission.READ_EXTERNAL_STORAGE"
        android:maxSdkVersion="28" />
    <uses-permission
        android:name="android.permission.WRITE_EXTERNAL_STORAGE"
        android:maxSdkVersion="28" />

    <application
        android:name=".PrivatVnApplication"
        android:allowBackup="false"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.PrivatVN">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:screenOrientation="portrait"
            android:theme="@style/Theme.PrivatVN"
            android:windowSoftInputMode="adjustResize" />

        <activity-alias
            android:name=".LauncherDefaultAlias"
            android:enabled="true"
            android:exported="true"
            android:icon="@mipmap/ic_launcher"
            android:label="@string/app_name"
            android:targetActivity=".MainActivity">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity-alias>

        <receiver
            android:name=".security.PrivatDeviceAdminReceiver"
            android:description="@string/device_admin_desc"
            android:exported="true"
            android:label="@string/app_name"
            android:permission="android.permission.BIND_DEVICE_ADMIN">
            <meta-data
                android:name="android.app.device_admin"
                android:resource="@xml/device_admin_receiver" />
            <intent-filter>
                <action android:name="android.app.action.DEVICE_ADMIN_ENABLED" />
            </intent-filter>
        </receiver>
    </application>
</manifest>
`,
  },
  {
    path: "app/src/main/res/values/strings.xml",
    group: "Manifest & Resource",
    description: "Nama aplikasi dan deskripsi Device Admin",
    content: `<resources>
    <string name="app_name">PRIVAT VN</string>
    <string name="device_admin_desc">Digunakan opsional pada Mode Device Owner untuk menyembunyikan aplikasi menggunakan DevicePolicyManager.setApplicationHidden().</string>
</resources>
`,
  },
  {
    path: "app/src/main/res/values/themes.xml",
    group: "Manifest & Resource",
    description: "Tema full-screen hitam obsidian (#050507)",
    content: `<resources>
    <style name="Theme.PrivatVN" parent="android:Theme.Material.NoActionBar">
        <item name="android:windowBackground">#050507</item>
        <item name="android:statusBarColor">@android:color/transparent</item>
        <item name="android:navigationBarColor">@android:color/transparent</item>
        <item name="android:windowDrawsSystemBarBackgrounds">true</item>
    </style>
</resources>
`,
  },
  {
    path: "app/src/main/res/xml/device_admin_receiver.xml",
    group: "Manifest & Resource",
    description: "Deklarasi kebijakan Device Admin",
    content: `<?xml version="1.0" encoding="utf-8"?>
<device-admin xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-policies>
        <force-lock />
    </uses-policies>
</device-admin>
`,
  },
  {
    path: "app/src/main/res/drawable/ic_launcher_background.xml",
    group: "Manifest & Resource",
    description: "Latar ikon adaptif hitam obsidian",
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#050507"
        android:pathData="M0,0h108v108h-108z" />
    <path
        android:fillColor="#18181B"
        android:fillAlpha="0.9"
        android:pathData="M0,0h108v46c-28,16 -54,-6 -84,8c-10,4 -18,8 -24,6z" />
    <path
        android:fillColor="#27272A"
        android:fillAlpha="0.55"
        android:pathData="M0,84c26,-16 54,10 82,-4c12,-6 20,-8 26,-4v32h-108z" />
</vector>
`,
  },
  {
    path: "app/src/main/res/drawable/ic_launcher_foreground.xml",
    group: "Manifest & Resource",
    description: "Foreground vektor ikon perisai gembok perak",
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#22FFFFFF"
        android:strokeColor="#E4E4E7"
        android:strokeWidth="2.4"
        android:pathData="M54,22 L76,31 C76,53 67,69 54,82 C41,69 32,53 32,31 Z" />
    <path
        android:strokeColor="#FFFFFF"
        android:strokeWidth="4.2"
        android:strokeLineCap="round"
        android:pathData="M45,51 V44 C45,39 49,35 54,35 C59,35 63,39 63,44 V51" />
    <path
        android:fillColor="#F4F4F5"
        android:pathData="M44,50 H64 C66.8,50 69,52.2 69,55 V65 C69,67.8 66.8,70 64,70 H44 C41.2,70 39,67.8 39,65 V55 C39,52.2 41.2,50 44,50 Z" />
    <path
        android:fillColor="#09090B"
        android:pathData="M54,56 A3,3 0 1,1 53.99,56 Z M52.5,58 H55.5 L56.2,64 H51.8 Z" />
</vector>
`,
  },
  {
    path: "app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml",
    group: "Manifest & Resource",
    description: "Adaptive launcher icon",
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
  },
  {
    path: "app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml",
    group: "Manifest & Resource",
    description: "Adaptive round launcher icon",
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
  },
  {
    path: "app/src/main/java/id/privatvn/app/PrivatVnApplication.kt",
    group: "Core & Keamanan",
    description: "Inisialisasi VaultStore dan MediaVaultManager",
    content: `package id.privatvn.app

import android.app.Application
import id.privatvn.app.data.MediaVaultManager
import id.privatvn.app.data.VaultStore

class PrivatVnApplication : Application() {
    lateinit var vaultStore: VaultStore
        private set

    lateinit var mediaVault: MediaVaultManager
        private set

    override fun onCreate() {
        super.onCreate()
        vaultStore = VaultStore(this)
        mediaVault = MediaVaultManager(this)
    }
}
`,
  },
  {
    path: "app/src/main/java/id/privatvn/app/MainActivity.kt",
    group: "Core & Keamanan",
    description: "Entry point dark edge-to-edge, auto-lock & auto-rehide observer",
    content: `package id.privatvn.app

import android.graphics.Color
import android.os.Bundle
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.fragment.app.FragmentActivity
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.lifecycleScope
import id.privatvn.app.data.VaultState
import id.privatvn.app.security.AppHiderManager
import id.privatvn.app.security.BiometricHelper
import id.privatvn.app.security.HideResult
import id.privatvn.app.ui.navigation.VaultApp
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch

class MainActivity : FragmentActivity() {

    private var locked by mutableStateOf(false)
    private lateinit var app: PrivatVnApplication
    private lateinit var hiderManager: AppHiderManager

    private val autoLockObserver = object : DefaultLifecycleObserver {
        override fun onStop(owner: LifecycleOwner) {
            lifecycleScope.launch {
                val current = app.vaultStore.state.first()
                if (current.hasPin && current.autoLock) {
                    app.vaultStore.recordBackgroundTime(System.currentTimeMillis())
                }
            }
        }

        override fun onStart(owner: LifecycleOwner) {
            lifecycleScope.launch {
                val current = app.vaultStore.state.first()

                // Auto re-hide app from launcher when returning to PRIVAT VN
                val rehidePkg = current.pendingRehidePkg
                if (!rehidePkg.isNullOrBlank() && current.autoRehideOnReturn) {
                    val result = hiderManager.hideApplication(rehidePkg, allowRootFallback = true)
                    if (result is HideResult.HiddenViaDeviceOwner || result is HideResult.HiddenViaRoot) {
                        app.vaultStore.setPendingRehidePackage(null)
                    } else {
                        app.vaultStore.setPendingRehidePackage(null)
                    }
                }

                if (current.hasPin && current.autoLock && current.lastBackgroundAt > 0L) {
                    val elapsed = System.currentTimeMillis() - current.lastBackgroundAt
                    if (elapsed >= current.timeout.durationMs) {
                        locked = true
                    }
                }
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(Color.TRANSPARENT)
        )
        app = application as PrivatVnApplication
        hiderManager = AppHiderManager(this)
        lifecycle.addObserver(autoLockObserver)

        setContent {
            val state by app.vaultStore.state.collectAsState(initial = VaultState())

            VaultApp(
                state = state,
                isLocked = locked,
                hiderManager = hiderManager,
                store = app.vaultStore,
                mediaVault = app.mediaVault,
                onUnlockSuccess = {
                    locked = false
                    lifecycleScope.launch {
                        app.vaultStore.recordBackgroundTime(0L)
                    }
                },
                onLockNow = { if (state.hasPin) locked = true },
                onRequestBiometric = { onSuccess, onError ->
                    if (BiometricHelper.canAuthenticate(this)) {
                        BiometricHelper.showPrompt(this, onSuccess, onError)
                    } else {
                        onError("Sensor sidik jari tidak tersedia di perangkat ini.")
                    }
                }
            )
        }
    }
}
`,
  },
  {
    path: "app/src/main/java/id/privatvn/app/data/VaultStore.kt",
    group: "Core & Keamanan",
    description: "Penyimpanan terpadu DataStore (aplikasi, foto/video & pengaturan)",
    content: `package id.privatvn.app.data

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
`,
  },
  {
    path: "app/src/main/java/id/privatvn/app/data/MediaVaultManager.kt",
    group: "Core & Keamanan",
    description: "Brankas internal foto & video privat (.nomedia) + MediaStore restore/delete",
    content: `package id.privatvn.app.data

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
`,
  },
  {
    path: "app/src/main/java/id/privatvn/app/data/InstalledAppsRepository.kt",
    group: "Core & Keamanan",
    description: "Pembaca daftar aplikasi terinstall dari PackageManager",
    content: `package id.privatvn.app.data

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.drawable.Drawable
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

data class InstalledAppInfo(
    val packageName: String,
    val appName: String,
    val icon: Drawable
)

class InstalledAppsRepository(private val context: Context) {

    suspend fun loadLaunchableApps(): List<InstalledAppInfo> = withContext(Dispatchers.IO) {
        val pm = context.packageManager
        val intent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
        val resolveInfos = pm.queryIntentActivities(intent, PackageManager.MATCH_ALL)

        resolveInfos
            .mapNotNull { info ->
                val pkg = info.activityInfo?.packageName ?: return@mapNotNull null
                if (pkg == context.packageName) return@mapNotNull null
                InstalledAppInfo(
                    packageName = pkg,
                    appName = info.loadLabel(pm).toString(),
                    icon = info.loadIcon(pm)
                )
            }
            .distinctBy { it.packageName }
            .sortedBy { it.appName.lowercase() }
    }

    fun loadIcon(packageName: String): Drawable? =
        runCatching { context.packageManager.getApplicationIcon(packageName) }.getOrNull()
}
`,
  },
  {
    path: "app/src/main/java/id/privatvn/app/security/PinCrypto.kt",
    group: "Core & Keamanan",
    description: "Hash PIN SHA-256 + salt acak (constant-time verify)",
    content: `package id.privatvn.app.security

import java.security.MessageDigest
import java.security.SecureRandom

object PinCrypto {
    private val secureRandom = SecureRandom()

    fun generateSaltHex(byteLength: Int = 16): String {
        val salt = ByteArray(byteLength)
        secureRandom.nextBytes(salt)
        return salt.toHex()
    }

    fun hashPin(pin: String, saltHex: String): String {
        val digest = MessageDigest.getInstance("SHA-256")
        val input = "$saltHex:$pin".toByteArray(Charsets.UTF_8)
        return digest.digest(input).toHex()
    }

    fun verifyPin(candidatePin: String, storedHashHex: String, storedSaltHex: String): Boolean {
        val candidateHash = hashPin(candidatePin, storedSaltHex)
        return MessageDigest.isEqual(
            candidateHash.toByteArray(Charsets.UTF_8),
            storedHashHex.toByteArray(Charsets.UTF_8)
        )
    }

    private fun ByteArray.toHex(): String =
        joinToString(separator = "") { "%02x".format(it) }
}
`,
  },
  {
    path: "app/src/main/java/id/privatvn/app/security/BiometricHelper.kt",
    group: "Core & Keamanan",
    description: "Integrasi BiometricPrompt sidik jari",
    content: `package id.privatvn.app.security

import androidx.biometric.BiometricManager
import androidx.biometric.BiometricManager.Authenticators.BIOMETRIC_STRONG
import androidx.biometric.BiometricManager.Authenticators.BIOMETRIC_WEAK
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity

object BiometricHelper {

    fun canAuthenticate(activity: FragmentActivity): Boolean {
        val manager = BiometricManager.from(activity)
        val result = manager.canAuthenticate(BIOMETRIC_STRONG or BIOMETRIC_WEAK)
        return result == BiometricManager.BIOMETRIC_SUCCESS
    }

    fun showPrompt(
        activity: FragmentActivity,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        val executor = ContextCompat.getMainExecutor(activity)
        val prompt = BiometricPrompt(
            activity,
            executor,
            object : BiometricPrompt.AuthenticationCallback() {
                override fun onAuthenticationSucceeded(
                    result: BiometricPrompt.AuthenticationResult
                ) {
                    onSuccess()
                }

                override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
                    if (errorCode != BiometricPrompt.ERROR_NEGATIVE_BUTTON &&
                        errorCode != BiometricPrompt.ERROR_USER_CANCELED
                    ) {
                        onError(errString.toString())
                    }
                }
            }
        )

        val promptInfo = BiometricPrompt.PromptInfo.Builder()
            .setTitle("Buka PRIVAT VN")
            .setSubtitle("Gunakan sidik jari untuk membuka brankas aplikasi")
            .setNegativeButtonText("Gunakan PIN")
            .build()

        prompt.authenticate(promptInfo)
    }
}
`,
  },
  {
    path: "app/src/main/java/id/privatvn/app/security/PrivatDeviceAdminReceiver.kt",
    group: "Core & Keamanan",
    description: "Receiver Device Admin untuk mode Device Owner",
    content: `package id.privatvn.app.security

import android.app.admin.DeviceAdminReceiver
import android.content.ComponentName
import android.content.Context

class PrivatDeviceAdminReceiver : DeviceAdminReceiver() {
    companion object {
        fun componentName(context: Context): ComponentName =
            ComponentName(context, PrivatDeviceAdminReceiver::class.java)
    }
}
`,
  },
  {
    path: "app/src/main/java/id/privatvn/app/security/AppHiderManager.kt",
    group: "Core & Keamanan",
    description: "Auto sembunyi total via Device Owner / Root + perintah ADB",
    content: `package id.privatvn.app.security

import android.app.admin.DevicePolicyManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File

enum class HideMethod(val label: String) {
    DEVICE_OWNER("Tersembunyi Total (Device Owner)"),
    ROOT("Tersembunyi Total (Root)"),
    VAULT_ONLY("Tersimpan di Brankas")
}

sealed interface HideResult {
    data object HiddenViaDeviceOwner : HideResult
    data object HiddenViaRoot : HideResult
    data object SavedInVaultNeedsPrivilege : HideResult
    data class Error(val message: String) : HideResult
}

class AppHiderManager(private val context: Context) {

    private val dpm: DevicePolicyManager =
        context.getSystemService(Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager

    private val adminComponent: ComponentName =
        PrivatDeviceAdminReceiver.componentName(context)

    fun isDeviceOwnerActive(): Boolean =
        runCatching { dpm.isDeviceOwnerApp(context.packageName) }.getOrDefault(false)

    fun isRootBinaryPresent(): Boolean {
        val paths = arrayOf(
            "/system/bin/su",
            "/system/xbin/su",
            "/sbin/su",
            "/su/bin/su",
            "/system/sd/xbin/su"
        )
        return paths.any { File(it).exists() }
    }

    suspend fun hideApplication(
        packageName: String,
        allowRootFallback: Boolean = true
    ): HideResult = withContext(Dispatchers.IO) {
        // 1. Real system-level total hide via Android Device Owner
        if (isDeviceOwnerActive()) {
            return@withContext try {
                val ok = dpm.setApplicationHidden(adminComponent, packageName, true)
                if (ok) {
                    HideResult.HiddenViaDeviceOwner
                } else {
                    HideResult.Error("Sistem menolak menyembunyikan $packageName")
                }
            } catch (e: SecurityException) {
                HideResult.Error(e.message ?: "Izin Device Owner tidak mencukupi")
            }
        }

        // 2. Real system-level total hide via Root (only if device is actually rooted)
        if (allowRootFallback && isRootBinaryPresent()) {
            val disabled = runRootCommand("pm disable-user --user 0 $packageName")
            if (disabled) {
                return@withContext HideResult.HiddenViaRoot
            }
        }

        // 3. Honest fallback: saved inside PRIVAT VN vault; needs Device Owner/Root/ADB to erase from launcher
        HideResult.SavedInVaultNeedsPrivilege
    }

    suspend fun unhideApplication(packageName: String, method: String = ""): Boolean =
        withContext(Dispatchers.IO) {
            if (isDeviceOwnerActive()) {
                val ok = runCatching {
                    dpm.setApplicationHidden(adminComponent, packageName, false)
                }.getOrDefault(false)
                if (ok) return@withContext true
            }

            if (method == HideMethod.ROOT.name || isRootBinaryPresent()) {
                if (runRootCommand("pm enable $packageName")) {
                    return@withContext true
                }
            }

            true
        }

    suspend fun launchFromVault(packageName: String, method: String = ""): Boolean {
        // Ensure package is temporarily unhidden so Android can start its activity
        if (isDeviceOwnerActive() || method == HideMethod.DEVICE_OWNER.name || method == HideMethod.ROOT.name) {
            unhideApplication(packageName, method)
        }
        val launchIntent = context.packageManager.getLaunchIntentForPackage(packageName)
            ?: return false
        launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        return runCatching {
            context.startActivity(launchIntent)
            true
        }.getOrDefault(false)
    }

    fun setLauncherIconHidden(hidden: Boolean) {
        val alias = ComponentName(context, "id.privatvn.app.LauncherDefaultAlias")
        val newState = if (hidden) {
            PackageManager.COMPONENT_ENABLED_STATE_DISABLED
        } else {
            PackageManager.COMPONENT_ENABLED_STATE_ENABLED
        }
        context.packageManager.setComponentEnabledSetting(
            alias,
            newState,
            PackageManager.DONT_KILL_APP
        )
    }

    fun buildAdbHideCommand(packageName: String): String =
        "adb shell pm disable-user --user 0 $packageName"

    fun buildAdbUnhideCommand(packageName: String): String =
        "adb shell pm enable $packageName"

    fun buildDeviceOwnerCommand(): String =
        "adb shell dpm set-device-owner \${context.packageName}/.security.PrivatDeviceAdminReceiver"

    private fun runRootCommand(cmd: String): Boolean = runCatching {
        val process = Runtime.getRuntime().exec(arrayOf("su", "-c", cmd))
        process.waitFor() == 0
    }.getOrDefault(false)
}
`,
  },
];
