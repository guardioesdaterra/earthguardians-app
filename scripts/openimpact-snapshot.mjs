// Manual workflow only. Real browser (Playwright) because the API host rejects plain HTTP.
// PUBLIC page only, no login, no secrets. Fails loudly if Cloudflare challenges the CI IP.
// Keeps the previous snapshot on failure. Group list extraction is NOT implemented yet (needs a verified public endpoint).
import { chromium } from 'playwright'
import { existsSync, writeFileSync } from 'node:fs'
const OUT = 'web/public/data/openimpact-snapshot.json'
const b = await chromium.launch(); const p = await b.newPage()
await p.goto('https://impact.openfuturecoalition.org/profile/member/1474', { waitUntil: 'networkidle' })
const t = await p.title(); const body = (await p.textContent('body')) || ''
await b.close()
if (/just a moment|attention required/i.test(t) || body.length < 200) { console.error('Blocked or empty page: keeping old snapshot'); process.exit(1) }
if (!existsSync(OUT)) writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), orgMemberId: 1474, groups: [] }, null, 2))
console.log('Page reachable; snapshot extraction not implemented yet')
