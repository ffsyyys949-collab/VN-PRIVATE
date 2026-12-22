package id.privatvn.app.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

@Composable
fun PadlockShieldLogo(size: Dp = 118.dp, modifier: Modifier = Modifier) {
    Canvas(modifier = modifier.size(size)) {
        val w = this.size.width
        val h = this.size.height

        // Metallic silver orbital rings
        rotate(degrees = -22f, pivot = Offset(w / 2f, h * 0.54f)) {
            drawOval(
                color = Color.White.copy(alpha = 0.65f),
                topLeft = Offset(w * 0.04f, h * 0.39f),
                size = Size(w * 0.92f, h * 0.30f),
                style = Stroke(width = 2.6f)
            )
        }
        rotate(degrees = 20f, pivot = Offset(w / 2f, h * 0.54f)) {
            drawOval(
                color = Color(0x88A1A1AA),
                topLeft = Offset(w * 0.08f, h * 0.41f),
                size = Size(w * 0.84f, h * 0.27f),
                style = Stroke(width = 2.0f)
            )
        }

        // Smoked black crystal shield
        val shield = Path().apply {
            moveTo(w * 0.50f, h * 0.10f)
            lineTo(w * 0.80f, h * 0.23f)
            cubicTo(w * 0.80f, h * 0.56f, w * 0.68f, h * 0.76f, w * 0.50f, h * 0.90f)
            cubicTo(w * 0.32f, h * 0.76f, w * 0.20f, h * 0.56f, w * 0.20f, h * 0.23f)
            close()
        }
        drawPath(
            path = shield,
            brush = Brush.linearGradient(
                colors = listOf(Color(0x663F3F46), Color(0x8818181B), Color(0xBB09090B))
            )
        )
        drawPath(
            path = shield,
            color = Color.White.copy(alpha = 0.72f),
            style = Stroke(width = 2.8f)
        )

        // Padlock shackle
        drawArc(
            color = Color(0xFFE4E4E7),
            startAngle = 180f,
            sweepAngle = 180f,
            useCenter = false,
            topLeft = Offset(w * 0.38f, h * 0.29f),
            size = Size(w * 0.24f, h * 0.28f),
            style = Stroke(width = w * 0.055f, cap = StrokeCap.Round)
        )

        // Smoked glass lock body
        drawRoundRect(
            brush = Brush.verticalGradient(
                colors = listOf(Color(0xFFF4F4F5), Color(0xFF71717A))
            ),
            topLeft = Offset(w * 0.33f, h * 0.45f),
            size = Size(w * 0.34f, h * 0.26f),
            cornerRadius = CornerRadius(w * 0.075f, w * 0.075f)
        )

        drawCircle(
            color = Color(0xFF09090B),
            radius = w * 0.036f,
            center = Offset(w * 0.50f, h * 0.56f)
        )
    }
}
