export interface KotlinProjectFile {
  path: string;
  language: 'kotlin' | 'xml' | 'gradle' | 'markdown';
  group: 'Konfigurasi & Manifest' | 'Keamanan & Data' | 'Tema & Komponen' | 'Layar Compose';
  description: string;
  content: string;
}

export const KOTLIN_CORE_FILES: KotlinProjectFile[] = [
  {
    path: 'settings.gradle.kts',
    language: 'gradle',
    group: 'Konfigurasi & Manifest',
    description: 'Konfigurasi root proyek Android Studio',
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
    path: 'build.gradle.kts',
    language: 'gradle',
    group: 'Konfigurasi & Manifest',
    description: 'Versi plugin Kotlin, Android Gradle, dan KSP',
    content: `plugins {
    id("com.android.application") version "8.7.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
    id("com.google.devtools.ksp") version "2.0.21-1.0.27" apply false
}
`,
  },
  {
    path: 'app/build.gradle.kts',
    language: 'gradle',
    group: 'Konfigurasi & Manifest',
    description: 'Dependensi Jetpack Compose, Room, DataStore, Navigation, dan Biometric',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("com.google.devtools.ksp")
}

android {
    namespace = "id.privatvn.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "id.privatvn.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        vectorDrawables {
            useSupportLibrary = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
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
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2024.10.01")
    implementation(composeBom)
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.navigation:navigation-compose:2.8.4")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.7")
    implementation("androidx.lifecycle:lifecycle-process:2.8.7")

    // DataStore Preferences (untuk hash PIN & pengaturan)
    implementation("androidx.datastore:datastore-preferences:1.1.1")

    // Room Database (untuk daftar aplikasi tersembunyi)
    implementation("androidx.room:room-runtime:2.6.1")
    implementation("androidx.room:room-ktx:2.6.1")
    ksp("androidx.room:room-compiler:2.6.1")

    // BiometricPrompt (Sidik Jari)
    implementation("androidx.biometric:biometric:1.1.0")
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    language: 'xml',
    group: 'Konfigurasi & Manifest',
    description: 'Izin QUERY_ALL_PACKAGES, USE_BIOMETRIC, alias ikon launcher, dan DeviceAdminReceiver',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!-- Dibutuhkan untuk membaca daftar seluruh aplikasi terinstall via PackageManager -->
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

        <!-- Alias launcher default (dapat dinonaktifkan untuk fitur Sembunyikan Ikon) -->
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

        <!-- Receiver Device Owner opsional untuk DevicePolicyManager.setApplicationHidden() -->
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
    path: 'app/src/main/res/xml/device_admin_receiver.xml',
    language: 'xml',
    group: 'Konfigurasi & Manifest',
    description: 'Deklarasi kebijakan Device Admin Receiver',
    content: `<?xml version="1.0" encoding="utf-8"?>
<device-admin xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-policies>
        <force-lock />
    </uses-policies>
</device-admin>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    language: 'xml',
    group: 'Konfigurasi & Manifest',
    description: 'Teks Bahasa Indonesia aplikasi',
    content: `<resources>
    <string name="app_name">PRIVAT VN</string>
    <string name="tagline">App Hider &amp; Vault</string>
    <string name="subtitle">Sembunyikan Aplikasi dengan Aman</string>
    <string name="device_admin_desc">Digunakan opsional pada Mode Device Owner untuk menyembunyikan aplikasi menggunakan DevicePolicyManager.setApplicationHidden().</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    language: 'xml',
    group: 'Konfigurasi & Manifest',
    description: 'Tema full-screen transparan untuk status & navigation bar',
    content: `<resources>
    <style name="Theme.PrivatVN" parent="android:Theme.Material.NoActionBar">
        <item name="android:windowBackground">@android:color/transparent</item>
        <item name="android:statusBarColor">@android:color/transparent</item>
        <item name="android:navigationBarColor">@android:color/transparent</item>
        <item name="android:windowFullscreen">false</item>
        <item name="android:windowDrawsSystemBarBackgrounds">true</item>
    </style>
</resources>
`,
  },
  {
    path: 'app/src/main/java/id/privatvn/app/PrivatVnApplication.kt',
    language: 'kotlin',
    group: 'Keamanan & Data',
    description: 'Kelas Application untuk inisialisasi Room Database dan DataStore',
    content: `package id.privatvn.app

import android.app.Application
import id.privatvn.app.data.HiddenAppDatabase
import id.privatvn.app.data.VaultPreferences

class PrivatVnApplication : Application() {
    lateinit var database: HiddenAppDatabase
        private set

    lateinit var preferences: VaultPreferences
        private set

    override fun onCreate() {
        super.onCreate()
        database = HiddenAppDatabase.getInstance(this)
        preferences = VaultPreferences(this)
    }
}
`,
  },
  {
    path: 'app/src/main/java/id/privatvn/app/security/PinCrypto.kt',
    language: 'kotlin',
    group: 'Keamanan & Data',
    description: 'Hashing PIN SHA-256 + salt acak & perbandingan constant-time (tanpa plain text)',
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
    path: 'app/src/main/java/id/privatvn/app/security/BiometricHelper.kt',
    language: 'kotlin',
    group: 'Keamanan & Data',
    description: 'Autentikasi sidik jari memakai AndroidX BiometricPrompt',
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
    path: 'app/src/main/java/id/privatvn/app/security/PrivatDeviceAdminReceiver.kt',
    language: 'kotlin',
    group: 'Keamanan & Data',
    description: 'DeviceAdminReceiver untuk Mode Device Owner opsional',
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
    path: 'app/src/main/java/id/privatvn/app/security/AppHiderManager.kt',
    language: 'kotlin',
    group: 'Keamanan & Data',
    description: 'Mode Normal (Vault + launcher manual) dan Mode Device Owner nyata (DevicePolicyManager.setApplicationHidden)',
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

    /**
     * Menyembunyikan aplikasi:
     * - Jika perangkat sudah diatur sebagai Device Owner, panggil setApplicationHidden() secara nyata.
     * - Jika Mode Normal (non-root), simpan ke Room Vault & arahkan user menyembunyikan ikon manual di launcher.
     */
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

    /**
     * Menampilkan kembali aplikasi (unhide) saat dikeluarkan dari Vault.
     */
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

    /**
     * Membuka aplikasi dari dalam Vault. Jika Device Owner menyembunyikannya, unhide sesaat sebelum launch.
     */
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

    /**
     * Mengatur alias ikon launcher PRIVAT VN (Sembunyikan Ikon toggle).
     */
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
  {
    path: 'app/src/main/java/id/privatvn/app/data/HiddenAppDatabase.kt',
    language: 'kotlin',
    group: 'Keamanan & Data',
    description: 'Room Entity, DAO, dan Database untuk menyimpan daftar aplikasi tersembunyi',
    content: `package id.privatvn.app.data

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "hidden_apps")
data class HiddenAppEntity(
    @PrimaryKey val packageName: String,
    val appName: String,
    val addedAt: Long = System.currentTimeMillis()
)

@Dao
interface HiddenAppDao {
    @Query("SELECT * FROM hidden_apps ORDER BY addedAt DESC")
    fun observeAll(): Flow<List<HiddenAppEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(apps: List<HiddenAppEntity>)

    @Query("DELETE FROM hidden_apps WHERE packageName = :packageName")
    suspend fun deleteByPackage(packageName: String)

    @Query("DELETE FROM hidden_apps")
    suspend fun deleteAll()
}

@Database(entities = [HiddenAppEntity::class], version = 1, exportSchema = false)
abstract class HiddenAppDatabase : RoomDatabase() {
    abstract fun hiddenAppDao(): HiddenAppDao

    companion object {
        @Volatile
        private var INSTANCE: HiddenAppDatabase? = null

        fun getInstance(context: Context): HiddenAppDatabase =
            INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    HiddenAppDatabase::class.java,
                    "privat_vn_vault.db"
                ).build().also { INSTANCE = it }
            }
    }
}
`,
  },
  {
    path: 'app/src/main/java/id/privatvn/app/data/VaultPreferences.kt',
    language: 'kotlin',
    group: 'Keamanan & Data',
    description: 'DataStore Preferences untuk PIN hash, salt, Auto-Lock, Timeout, Transparansi 80%, & opsi aplikasi',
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

private val Context.vaultDataStore by preferencesDataStore(name = "privat_vn_prefs")

enum class LockTimeout(val label: String, val durationMs: Long) {
    IMMEDIATE("Langsung", 0L),
    ONE_MINUTE("1 Menit", 60_000L),
    FIVE_MINUTES("5 Menit", 300_000L)
}

data class VaultPrefsState(
    val pinHash: String? = null,
    val pinSalt: String? = null,
    val autoLock: Boolean = true,
    val timeout: LockTimeout = LockTimeout.IMMEDIATE,
    val fingerprintEnabled: Boolean = true,
    val transparency: Float = 0.80f,
    val hideIcon: Boolean = false,
    val appName: String = "PRIVAT VN",
    val deviceOwnerMode: Boolean = false,
    val lastBackgroundAt: Long = 0L
) {
    val hasPin: Boolean get() = !pinHash.isNullOrBlank() && !pinSalt.isNullOrBlank()
}

class VaultPreferences(private val context: Context) {

    private object Keys {
        val PIN_HASH = stringPreferencesKey("pin_hash")
        val PIN_SALT = stringPreferencesKey("pin_salt")
        val AUTO_LOCK = booleanPreferencesKey("auto_lock")
        val TIMEOUT = stringPreferencesKey("lock_timeout")
        val FINGERPRINT = booleanPreferencesKey("fingerprint_enabled")
        val TRANSPARENCY = floatPreferencesKey("glass_transparency")
        val HIDE_ICON = booleanPreferencesKey("hide_launcher_icon")
        val APP_NAME = stringPreferencesKey("app_display_name")
        val DEVICE_OWNER = booleanPreferencesKey("device_owner_mode")
        val LAST_BG = longPreferencesKey("last_background_at")
    }

    val state: Flow<VaultPrefsState> = context.vaultDataStore.data.map { prefs ->
        val timeoutName = prefs[Keys.TIMEOUT] ?: LockTimeout.IMMEDIATE.name
        VaultPrefsState(
            pinHash = prefs[Keys.PIN_HASH],
            pinSalt = prefs[Keys.PIN_SALT],
            autoLock = prefs[Keys.AUTO_LOCK] ?: true,
            timeout = runCatching { LockTimeout.valueOf(timeoutName) }
                .getOrDefault(LockTimeout.IMMEDIATE),
            fingerprintEnabled = prefs[Keys.FINGERPRINT] ?: true,
            transparency = prefs[Keys.TRANSPARENCY] ?: 0.80f,
            hideIcon = prefs[Keys.HIDE_ICON] ?: false,
            appName = prefs[Keys.APP_NAME] ?: "PRIVAT VN",
            deviceOwnerMode = prefs[Keys.DEVICE_OWNER] ?: false,
            lastBackgroundAt = prefs[Keys.LAST_BG] ?: 0L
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

    suspend fun setTransparency(value: Float) {
        context.vaultDataStore.edit { it[Keys.TRANSPARENCY] = value.coerceIn(0.25f, 1f) }
    }

    suspend fun setHideIcon(hidden: Boolean) {
        context.vaultDataStore.edit { it[Keys.HIDE_ICON] = hidden }
    }

    suspend fun setAppName(name: String) {
        context.vaultDataStore.edit { it[Keys.APP_NAME] = name.ifBlank { "PRIVAT VN" } }
    }

    suspend fun setDeviceOwnerMode(enabled: Boolean) {
        context.vaultDataStore.edit { it[Keys.DEVICE_OWNER] = enabled }
    }

    suspend fun recordBackgroundTime(timestamp: Long) {
        context.vaultDataStore.edit { it[Keys.LAST_BG] = timestamp }
    }
}
`,
  },
  {
    path: 'app/src/main/java/id/privatvn/app/data/InstalledAppsRepository.kt',
    language: 'kotlin',
    group: 'Keamanan & Data',
    description: 'Membaca daftar asli aplikasi terinstall (ikon, nama, package name) via PackageManager',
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
}
`,
  },
  {
    path: 'app/src/main/java/id/privatvn/app/MainActivity.kt',
    language: 'kotlin',
    group: 'Keamanan & Data',
    description: 'Edge-to-edge full-screen Activity dengan Lifecycle Auto-Lock sesuai alur PRIVAT VN',
    content: `package id.privatvn.app

import android.os.Bundle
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
import id.privatvn.app.data.VaultPrefsState
import id.privatvn.app.security.AppHiderManager
import id.privatvn.app.security.BiometricHelper
import id.privatvn.app.ui.navigation.VaultNavHost
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch

class MainActivity : FragmentActivity(), DefaultLifecycleObserver {

    private var locked by mutableStateOf(false)
    private lateinit var app: PrivatVnApplication
    private lateinit var hiderManager: AppHiderManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super<FragmentActivity>.onCreate(savedInstanceState)
        enableEdgeToEdge()
        app = application as PrivatVnApplication
        hiderManager = AppHiderManager(this)
        lifecycle.addObserver(this)

        setContent {
            val prefs by app.preferences.state.collectAsState(initial = VaultPrefsState())
            val hiddenApps by app.database.hiddenAppDao()
                .observeAll()
                .collectAsState(initial = emptyList())

            VaultNavHost(
                prefs = prefs,
                hiddenApps = hiddenApps,
                isLocked = locked,
                hiderManager = hiderManager,
                preferences = app.preferences,
                dao = app.database.hiddenAppDao(),
                onUnlockSuccess = { locked = false },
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

    override fun onStop(owner: LifecycleOwner) {
        lifecycleScope.launch {
            val current = app.preferences.state.first()
            if (current.hasPin && current.autoLock) {
                app.preferences.recordBackgroundTime(System.currentTimeMillis())
            }
        }
    }

    override fun onStart(owner: LifecycleOwner) {
        lifecycleScope.launch {
            val current = app.preferences.state.first()
            // PENTING: Hanya kunci jika PIN sudah dibuat manual oleh user di Pengaturan
            if (current.hasPin && current.autoLock && current.lastBackgroundAt > 0L) {
                val elapsed = System.currentTimeMillis() - current.lastBackgroundAt
                if (elapsed >= current.timeout.durationMs) {
                    locked = true
                }
            }
        }
    }
}
`,
  },
];
