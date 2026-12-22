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
    description: "Izin QUERY_ALL_PACKAGES, USE_BIOMETRIC & Device Admin",
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <uses-permission
        android:name="android.permission.QUERY_ALL_PACKAGES"
        tools:ignore="QueryAllPackagesPermission" />
    <uses-permission android:name="android.permission.USE_BIOMETRIC" />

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
    description: "Inisialisasi VaultStore terpadu",
    content: `package id.privatvn.app

import android.app.Application
import id.privatvn.app.data.VaultStore

class PrivatVnApplication : Application() {
    lateinit var vaultStore: VaultStore
        private set

    override fun onCreate() {
        super.onCreate()
        vaultStore = VaultStore(this)
    }
}
`,
  },
  {
    path: "app/src/main/java/id/privatvn/app/MainActivity.kt",
    group: "Core & Keamanan",
    description: "Entry point full-screen dark edge-to-edge & auto-lock lifecycle",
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
    description: "Penyimpanan terpadu DataStore Preferences + JSONArray",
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
    description: "Mode Normal & DevicePolicyManager.setApplicationHidden()",
    content: `package id.privatvn.app.security

import android.app.admin.DevicePolicyManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager

sealed interface HideResult {
    data object HiddenViaDeviceOwner : HideResult
    data object SavedInVaultNormalMode : HideResult
    data class Error(val message: String) : HideResult
}

class AppHiderManager(private val context: Context) {

    private val dpm: DevicePolicyManager =
        context.getSystemService(Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager

    private val adminComponent: ComponentName =
        PrivatDeviceAdminReceiver.componentName(context)

    fun isDeviceOwnerActive(): Boolean =
        dpm.isDeviceOwnerApp(context.packageName)

    fun hideApplication(packageName: String, useDeviceOwner: Boolean): HideResult {
        if (useDeviceOwner && isDeviceOwnerActive()) {
            return try {
                val success = dpm.setApplicationHidden(adminComponent, packageName, true)
                if (success) HideResult.HiddenViaDeviceOwner
                else HideResult.Error("Sistem menolak menyembunyikan $packageName")
            } catch (e: SecurityException) {
                HideResult.Error(e.message ?: "Izin Device Owner tidak mencukupi")
            }
        }
        return HideResult.SavedInVaultNormalMode
    }

    fun unhideApplication(packageName: String): Boolean {
        if (isDeviceOwnerActive()) {
            return try {
                dpm.setApplicationHidden(adminComponent, packageName, false)
            } catch (_: SecurityException) {
                false
            }
        }
        return true
    }

    fun launchFromVault(packageName: String): Boolean {
        if (isDeviceOwnerActive()) {
            runCatching {
                dpm.setApplicationHidden(adminComponent, packageName, false)
            }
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
}
`,
  },
];
