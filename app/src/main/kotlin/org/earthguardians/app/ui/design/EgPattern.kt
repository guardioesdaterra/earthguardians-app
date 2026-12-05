/**
 * app/src/main/kotlin/org/earthguardians/app/ui/design/EgPattern.kt
 * @notes Tile is 200dp on screen whatever the density (assets are 600px). [near: val px = (200f * density).toInt().coerceAtLeast(]
 */
package org.earthguardians.app.ui.design

import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.ImageShader
import androidx.compose.ui.graphics.ShaderBrush
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.res.imageResource
import org.earthguardians.app.R
import org.earthguardians.app.ui.theme.LocalIsDark
import org.earthguardians.app.ui.theme.egPalette

/**
 * Line-art background tiles (200dp seamless tiles, thin strokes at ~20% opacity).
 * Topo Contours is the main pattern; Leaf Scatter alternates with it: tab screens
 * alternate by tab order (home topo, events leaves, stories topo, maps leaves,
 * more topo) and a screen pushed from a tab uses the other pattern.
 */
enum class EgPattern { Topo, Leaves }

/** Pattern for a nav route, keeping the alternation rule in one place. */
fun egPatternForRoute(route: String?): EgPattern {
    val base = route?.substringBefore('?')?.substringBefore('/') ?: ""
    return when (base) {
        "home", "stories", "more", "event" -> EgPattern.Topo
        else -> EgPattern.Leaves
    }
}

/** Solid palette background plus a tiled line-art pattern, drawn once behind the content. */
@Composable
fun Modifier.egPatternBackground(pattern: EgPattern): Modifier {
    val dark = LocalIsDark.current
    val resId = when (pattern) {
        EgPattern.Topo -> if (dark) R.drawable.eg_pattern_topo_dark else R.drawable.eg_pattern_topo_light
        EgPattern.Leaves -> if (dark) R.drawable.eg_pattern_leaves_dark else R.drawable.eg_pattern_leaves_light
    }
    val source = ImageBitmap.imageResource(resId)
    val density = LocalDensity.current.density
    val brush = remember(resId, density) {
        val px = (200f * density).toInt().coerceAtLeast(1)
        val scaled = android.graphics.Bitmap.createScaledBitmap(source.asAndroidBitmap(), px, px, true).asImageBitmap()
        ShaderBrush(ImageShader(scaled, TileMode.Repeated, TileMode.Repeated))
    }
    val base = egPalette.background
    return this.drawBehind {
        drawRect(base)
        drawRect(brush)
    }
}
