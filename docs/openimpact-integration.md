# Open Impact integration (branch design)
Constraint: ofc.currentcos.com/api.svc answers only real browsers (Cloudflare 403 for plain HTTP). So no edge function, no OkHttp.

## Architecture
1. Live reads: OpenImpactBridge runs a WebView on impact.openfuturecoalition.org. The user signs in there (own account). The page's own session is used for read-only list calls from an allowlist. App stores no password/token.
2. Offline/public: data/openimpact-snapshot.json (OiSnapshot), refreshed by a manual Playwright workflow; if Cloudflare blocks CI it fails and the old snapshot stays.
3. Writes (join, create group/project, post): handed off to the OI web UI in the in-app WebView. Reason: delete needs native confirm(), project create unverified, sponsorship touches other people's groups.
4. OI adapter lives in this package only; nothing from OI is exposed to the public web build.
5. Map crew layers stay where they are (EG-Maps), not moved to OI.

## Unverified (needs a device/CI run)
- Kotlin not compiled here (CI only per AGENTS.md).
- SESSION_KEY storage name and the exact list request body: confirm in WebView on device.
- Whether Playwright on GitHub runners passes Cloudflare.
- Item field names in parseGroups are from observed shapes of /group listings; verify against a real response.
