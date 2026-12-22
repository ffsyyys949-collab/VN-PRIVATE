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
import id.privatvn.app.data.DarkThemeVariant
import kotlin.math.sin

object ObsidianColors {
    val PureBlack = Color(0xFF040406)
    val DeepCharcoal = Color(0xFF0D0F13)
    val GraphiteTop = Color(0xFF1A1C22)
    val MutedText = Color(0xFFA1A1AA)
    val GlassWhite = Color(0xFFFFFFFF)
    val WarningGlassBg = Color(0x38F59E0B)
    val WarningGlassBorder = Color(0x88FCD34D)
    val SuccessGlassBg = Color(0x2E10B981)
    val SuccessGlassBorder = Color(0x886EE7B7)
    val DangerText = Color(0xFFFCA5A5)
}

fun Modifier.darkGlassCard(
    transparency: Float = 0.80f,
    cornerRadius: Dp = 24.dp,
    borderAlpha: Float = 0.22f
): Modifier = this
    .clip(RoundedCornerShape(cornerRadius))
    .background(Color.White.copy(alpha = (transparency * 0.11f).coerceIn(0.04f, 0.18f)))
    .border(
        width = 1.dp,
        color = Color.White.copy(alpha = borderAlpha),
        shape = RoundedCornerShape(cornerRadius)
    )

@Composable
fun ObsidianBackdrop(
    variant: DarkThemeVariant = DarkThemeVariant.OBSIDIAN,
    content: @Composable BoxScope.() -> Unit
) {
    val gradientColors = when (variant) {
        DarkThemeVariant.OBSIDIAN -> listOf(Color(0xFF141519), Color(0xFF08090C), Color(0xFF020203))
        DarkThemeVariant.GRAPHITE -> listOf(Color(0xFF20222A), Color(0xFF111318), Color(0xFF07080A))
        DarkThemeVariant.CHARCOAL -> listOf(Color(0xFF151922), Color(0xFF0B0E14), Color(0xFF040507))
    }

    val transition = rememberInfiniteTransition(label = "obsidian")
    val wavePhase by transition.animateFloat(
        initialValue = 0f,
        targetValue = (Math.PI * 2).toFloat(),
        animationSpec = infiniteRepeatable(
            animation = tween(10000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "wave"
    )
    val bubbleRise by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(16000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "bubbles"
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(colors = gradientColors))
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height

            // Subtle faint silver ambient bubbles
            val bubbleSpecs = listOf(
                Triple(0.14f, 0.10f, 12f),
                Triple(0.32f, 0.48f, 7f),
                Triple(0.56f, 0.24f, 15f),
                Triple(0.74f, 0.68f, 9f),
                Triple(0.88f, 0.34f, 13f)
            )
            bubbleSpecs.forEach { (xRatio, offset, radius) ->
                val yNorm = (offset - bubbleRise + 1f) % 1f
                val cx = w * xRatio + sin(wavePhase + xRatio * 7f) * 12f
                val cy = h * yNorm
                drawCircle(
                    color = Color.White.copy(alpha = 0.06f),
                    radius = radius,
                    center = Offset(cx, cy)
                )
                drawCircle(
                    color = Color.White.copy(alpha = 0.14f),
                    radius = radius,
                    center = Offset(cx, cy),
                    style = Stroke(width = 1.1f)
                )
            }

            // Dark liquid waves at bottom
            val wave1 = Path().apply {
                moveTo(0f, h * 0.85f)
                var x = 0f
                while (x <= w) {
                    val y = h * 0.85f + sin((x / w) * Math.PI * 2 + wavePhase).toFloat() * 22f
                    lineTo(x, y)
                    x += 16f
                }
                lineTo(w, h)
                lineTo(0f, h)
                close()
            }
            drawPath(wave1, color = Color(0x18FFFFFF))
            drawPath(
                path = wave1,
                color = Color.White.copy(alpha = 0.12f),
                style = Stroke(width = 1.2f)
            )

            val wave2 = Path().apply {
                moveTo(0f, h * 0.91f)
                var x = 0f
                while (x <= w) {
                    val y = h * 0.91f + sin((x / w) * Math.PI * 2 - wavePhase * 1.15f).toFloat() * 16f
                    lineTo(x, y)
                    x += 16f
                }
                lineTo(w, h)
                lineTo(0f, h)
                close()
            }
            drawPath(wave2, color = Color(0xAA000000))
        }
        content()
    }
}
