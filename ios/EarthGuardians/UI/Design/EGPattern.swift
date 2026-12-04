import SwiftUI

/**
 * Line-art background tiles (200pt seamless tiles, thin strokes at ~20% opacity).
 * Topo Contours is the main pattern; Leaf Scatter alternates with it: tab screens
 * alternate by tab order (home topo, events leaves, stories topo, maps leaves,
 * more topo) and a screen pushed from a tab uses the other pattern.
 */
enum EGPattern {
    case topo, leaves

    func imageName(dark: Bool) -> String {
        switch self {
        case .topo: return dark ? "EGPatternTopoDark" : "EGPatternTopoLight"
        case .leaves: return dark ? "EGPatternLeavesDark" : "EGPatternLeavesLight"
        }
    }
}

/// Solid palette background plus a tiled line-art pattern. Use in place of
/// `palette.background.ignoresSafeArea()`.
struct EGPatternBackground: View {
    @Environment(\.egPalette) private var palette
    let pattern: EGPattern

    init(_ pattern: EGPattern) { self.pattern = pattern }

    var body: some View {
        ZStack {
            palette.background
            Image(pattern.imageName(dark: palette.isDark))
                .resizable(resizingMode: .tile)
        }
        .ignoresSafeArea()
    }
}
