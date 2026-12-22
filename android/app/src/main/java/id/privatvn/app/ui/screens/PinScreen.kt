package id.privatvn.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Backspace
import androidx.compose.material.icons.filled.Fingerprint
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import id.privatvn.app.ui.components.PadlockShieldLogo
import id.privatvn.app.ui.theme.ObsidianColors

enum class PinMode(val title: String) {
    UNLOCK("Masukkan PIN"),
    CREATE("Buat PIN Baru"),
    CONFIRM("Konfirmasi PIN"),
    VERIFY_OLD("Verifikasi PIN Lama"),
    DELETE("Hapus PIN")
}

@Composable
fun PinScreen(
    mode: PinMode,
    appName: String,
    fingerprintEnabled: Boolean,
    onBack: (() -> Unit)?,
    onSubmit: (String) -> Boolean,
    onFingerprintClick: () -> Unit
) {
    var digits by remember(mode) { mutableStateOf("") }
    var errorText by remember(mode) { mutableStateOf<String?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(horizontal = 24.dp, vertical = 20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            if (onBack != null) {
                IconButton(
                    onClick = onBack,
                    modifier = Modifier
                        .size(44.dp)
                        .clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.08f))
                        .border(1.dp, Color.White.copy(alpha = 0.22f), CircleShape)
                ) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Kembali", tint = Color.White)
                }
            } else {
                Spacer(Modifier.size(44.dp))
            }
            Text(
                appName,
                color = ObsidianColors.MutedText,
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
                letterSpacing = 2.sp
            )
            Spacer(Modifier.size(44.dp))
        }

        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            PadlockShieldLogo(size = 86.dp)
            Spacer(Modifier.height(16.dp))
            Text(mode.title, color = Color.White, fontSize = 24.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(22.dp))

            Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                repeat(5) { idx ->
                    val filled = idx < digits.length
                    Box(
                        modifier = Modifier
                            .size(16.dp)
                            .clip(CircleShape)
                            .background(if (filled) Color.White else Color.White.copy(alpha = 0.08f))
                            .border(
                                2.dp,
                                if (filled) Color.White else Color.White.copy(alpha = 0.42f),
                                CircleShape
                            )
                    )
                }
            }

            Spacer(Modifier.height(12.dp))
            Text(
                text = errorText ?: "",
                color = ObsidianColors.DangerText,
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold
            )
        }

        val rows = listOf(
            listOf("1", "2", "3"),
            listOf("4", "5", "6"),
            listOf("7", "8", "9")
        )

        Column(
            verticalArrangement = Arrangement.spacedBy(16.dp),
            modifier = Modifier.padding(bottom = 16.dp)
        ) {
            rows.forEach { row ->
                Row(horizontalArrangement = Arrangement.spacedBy(20.dp)) {
                    row.forEach { key ->
                        DarkKeypadButton(label = key) {
                            if (digits.length < 5) {
                                errorText = null
                                digits += key
                                if (digits.length == 5 && !onSubmit(digits)) {
                                    errorText = "PIN tidak cocok. Coba lagi."
                                    digits = ""
                                }
                            }
                        }
                    }
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(20.dp)) {
                if (mode == PinMode.UNLOCK && fingerprintEnabled) {
                    DarkIconKeypadButton(onClick = onFingerprintClick) {
                        Icon(
                            imageVector = Icons.Default.Fingerprint,
                            contentDescription = "Sidik Jari",
                            tint = Color.White,
                            modifier = Modifier.size(32.dp)
                        )
                    }
                } else {
                    Spacer(Modifier.size(74.dp))
                }

                DarkKeypadButton(label = "0") {
                    if (digits.length < 5) {
                        errorText = null
                        digits += "0"
                        if (digits.length == 5 && !onSubmit(digits)) {
                            errorText = "PIN tidak cocok. Coba lagi."
                            digits = ""
                        }
                    }
                }

                DarkIconKeypadButton(onClick = { if (digits.isNotEmpty()) digits = digits.dropLast(1) }) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.Backspace,
                        contentDescription = "Hapus",
                        tint = Color.White,
                        modifier = Modifier.size(24.dp)
                    )
                }
            }
        }
    }
}

@Composable
private fun DarkKeypadButton(label: String, onClick: () -> Unit) {
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .size(74.dp)
            .clip(CircleShape)
            .background(Color.White.copy(alpha = 0.08f))
            .border(1.dp, Color.White.copy(alpha = 0.24f), CircleShape)
            .clickable(onClick = onClick)
    ) {
        Text(label, color = Color.White, fontSize = 26.sp, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
private fun DarkIconKeypadButton(onClick: () -> Unit, content: @Composable () -> Unit) {
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .size(74.dp)
            .clip(CircleShape)
            .background(Color.White.copy(alpha = 0.06f))
            .border(1.dp, Color.White.copy(alpha = 0.20f), CircleShape)
            .clickable(onClick = onClick)
    ) {
        content()
    }
}
