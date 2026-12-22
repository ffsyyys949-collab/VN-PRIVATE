package id.privatvn.app.ui.theme

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlin.math.sin

object AquaColors {
    val TopSky = Color(0xFF39B8F3)
    val MidCerulean = Color(0xFF1479C9)
    val DeepSapphire = Color(0xFF083D7F)
    val AmberGlass = Color(0x55F59E0B)
    val EmeraldGlass = Color(0x4510B981)
}

fun Modifier.glassCard(
    transparency: Float = 0.80f,
    cornerRadius: Dp = 24.dp,
    borderAlpha: Float = 0.45f
): Modifier = this
    .clip(RoundedCornerShape(cornerRadius))
    .background(Color.White.copy(alpha = (transparency * 0.22f).coerceIn(0.06f, 0.42f)))
    .border(
        width = 1.dp,
        color = Color.White.copy(alpha = borderAlpha),
        shape = RoundedCornerShape(cornerRadius)
    )

@Composable
fun WaterGlassBackground(
    content: @Composable BoxScope.() -> Unit
) {
    val transition = rememberInfiniteTransition(label = "water")
    val wavePhase by transition.animateFloat(
        initialValue = 0f,
        targetValue = (Math.PI * 2).toFloat(),
        animationSpec = infiniteRepeatable(
            animation = tween(9000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "wave"
    )
    val bubbleRise by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(14000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "bubbles"
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    colors = listOf(
                        AquaColors.TopSky,
                        AquaColors.MidCerulean,
                        AquaColors.DeepSapphire
                    )
                )
            )
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height

            val bubbleSpecs = listOf(
                Triple(0.12f, 0.08f, 15f),
                Triple(0.28f, 0.48f, 9f),
                Triple(0.52f, 0.22f, 19f),
                Triple(0.71f, 0.66f, 11f),
                Triple(0.86f, 0.34f, 16f),
                Triple(0.41f, 0.80f, 8f)
            )
            bubbleSpecs.forEach { (xRatio, offset, radius) ->
                val yNorm = (offset - bubbleRise + 1f) % 1f
                val cx = w * xRatio + sin(wavePhase + xRatio * 8f) * 14f
                val cy = h * yNorm
                drawCircle(
                    color = Color.White.copy(alpha = 0.20f),
                    radius = radius,
                    center = Offset(cx, cy)
                )
                drawCircle(
                    color = Color.White.copy(alpha = 0.48f),
                    radius = radius,
                    center = Offset(cx, cy),
                    style = Stroke(width = 1.4f)
                )
            }

            val wave1 = Path().apply {
                moveTo(0f, h * 0.84f)
                var x = 0f
                while (x <= w) {
                    val y = h * 0.84f + sin((x / w) * Math.PI * 2 + wavePhase).toFloat() * 26f
                    lineTo(x, y)
                    x += 16f
                }
                lineTo(w, h)
                lineTo(0f, h)
                close()
            }
            drawPath(wave1, color = Color(0x33BAE6FD))

            val wave2 = Path().apply {
                moveTo(0f, h * 0.90f)
                var x = 0f
                while (x <= w) {
                    val y = h * 0.90f + sin((x / w) * Math.PI * 2 - wavePhase * 1.1f).toFloat() * 20f
                    lineTo(x, y)
                    x += 16f
                }
                lineTo(w, h)
                lineTo(0f, h)
                close()
            }
            drawPath(wave2, color = Color(0x5508326B))
        }
        content()
    }
}
