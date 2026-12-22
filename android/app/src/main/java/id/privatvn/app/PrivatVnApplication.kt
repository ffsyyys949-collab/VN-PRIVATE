package id.privatvn.app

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
