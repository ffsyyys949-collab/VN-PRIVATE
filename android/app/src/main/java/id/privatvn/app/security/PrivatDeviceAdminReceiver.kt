package id.privatvn.app.security

import android.app.admin.DeviceAdminReceiver
import android.content.ComponentName
import android.content.Context

class PrivatDeviceAdminReceiver : DeviceAdminReceiver() {
    companion object {
        fun componentName(context: Context): ComponentName =
            ComponentName(context, PrivatDeviceAdminReceiver::class.java)
    }
}
