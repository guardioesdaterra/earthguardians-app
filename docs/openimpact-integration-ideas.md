# Open Impact × EG: integration possibilities
Data available read-only (verified 2026-12-05): public projects (70 in the coalition, 3 EG), with places (country, 15 with lat/lon), themes (impact indicators and topics), dates; public events (42, with dates); groups; EG org id 1474.

## Shipped in this drop (web)
1. Impact explorer page /openimpact-explore: dot map (EG vs coalition), filters (country, theme, EG only), project list linking to the owning OI group, coalition events with "Add to calendar" (.ics made in the browser), link to EG-Maps. Data: web/public/data/openimpact-ecosystem.json (one-time capture).
## Proposals, not built
2. EG-Maps layer "Open Impact projects": same 15 coordinates as a toggle layer; crew popup shows "Join on Open Impact" when a crew name matches an OI group (needs crew-to-group matching table, manual).
3. Redirect hub /go?to=oi-group&id=...: one URL that opens the app deep link on mobile (earthguardians://openimpact/group/ID) and falls back to the OI page; same for EG-Maps pins.
4. Impact bento on Home: counts (projects, countries, themes) from the snapshot.
5. Narrative path "Crew → Project → Impact": one story page per EG project using themes as indicators (needs real project descriptions; list endpoint returns them empty, detail endpoint not yet mapped).
6. Event reminders in the app: events from snapshot to local notifications (Android WorkManager / iOS BGTask already exist in the app).
7. Daily snapshot refresh: needs a browser that passes Cloudflare. GitHub-hosted Playwright is unverified; alternative is a scheduled signed-in browser run that commits the JSON (needs the user's OK per run).
8. Write flows (join, create project): stay on the OI site, by design (sponsorship touches other people's groups).
## Caveats
- Event end dates in the source are date-only and look wrong; the .ics uses start + 1h.
- Coalition data includes other organizations' public projects; no member names, emails or phones were collected.
- Project links go to the owning OI group page (group id is known); a per-project URL was not verified, so none is used.
- Page not rendered or lint-checked by me (Nuxt build runs in CI); the pure logic has 6 passing node tests.
