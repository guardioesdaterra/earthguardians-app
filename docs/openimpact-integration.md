# Open Impact integration, v2 (Android + iOS + PWA). Replaces the v1 doc.
Constraint: ofc.currentcos.com/api.svc answers only real browsers (Cloudflare 403 for plain HTTP).

| Platform | Live read | Offline | Writes |
|---|---|---|---|
| Android | OpenImpactBridge (WebView, user signs in, allowlist) | snapshot | OI web in WebView |
| iOS | OpenImpactBridge.swift (WKWebView + callAsyncJavaScript, allowlist), parsing in EGCore (swift test) | snapshot | OI web |
| PWA | none possible (cross-origin, Cloudflare, session on another origin) | snapshot via useOpenImpact | link to OI web |

Rules: read-only allowlist (/group/listwithfilter, /projecti/user/listwithfilter); user's own session only; no password/token stored; no write paths in code; adapter isolated (package org.earthguardians.app.openimpact, ios/.../OpenImpact, web/utils/openimpact.mjs + web/composables/useOpenImpact.ts).

## Unverified (needs CI + device)
- Nothing compiled/run here. Session lookup assumes the OI SPA keeps its session id (GUID) in sessionStorage/localStorage. If it is in memory or an httpOnly cookie, live reads return not-signed-in and the app falls back to the snapshot.
- List request body and item field names (GroupID/Groupname/...) come from observed shapes; check against a real response.
- Playwright through Cloudflare on GitHub runners; snapshot extraction itself is not written yet (snapshot is empty).
- Not wired into UI yet: Compose/SwiftUI screens and Nuxt page are not included; only data layer + bridge + composable.
