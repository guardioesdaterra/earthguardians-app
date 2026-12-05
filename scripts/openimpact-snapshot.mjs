import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
const b = await chromium.launch(); const p = await b.newPage();
await p.goto('https://impact.openfuturecoalition.org/profile/member/1474', { waitUntil: 'networkidle' });
const title = await p.title();
if (/just a moment|attention required/i.test(title)) { console.error('Cloudflare challenge on CI: aborting'); process.exit(1); }
writeFileSync('data/openimpact-snapshot.json', JSON.stringify({ generatedAt: new Date().toISOString(), orgMemberId: 1474, groups: [], projects: [] }, null, 2));
await b.close();
