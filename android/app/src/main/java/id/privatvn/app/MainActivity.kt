package id.privatvn.app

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
