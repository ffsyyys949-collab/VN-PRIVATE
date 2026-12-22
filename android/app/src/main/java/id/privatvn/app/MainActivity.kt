package id.privatvn.app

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
        super.onCreate(savedInstanceState)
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
            if (current.hasPin && current.autoLock && current.lastBackgroundAt > 0L) {
                val elapsed = System.currentTimeMillis() - current.lastBackgroundAt
                if (elapsed >= current.timeout.durationMs) {
                    locked = true
                }
            }
        }
    }
}
