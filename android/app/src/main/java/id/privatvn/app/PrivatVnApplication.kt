package id.privatvn.app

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
