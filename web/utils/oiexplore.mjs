// Pure helpers for the Open Impact explorer (no Nuxt, unit-tested with node --test).
export const OI_ORIGIN = 'https://impact.openfuturecoalition.org'
export const EG_MAPS_URL = 'https://guardioesdaterra.github.io/EG-Maps/'

export function normalizeEco(raw) {
  const o = raw && typeof raw === 'object' ? raw : {}
  const projects = (Array.isArray(o.projects) ? o.projects : []).flatMap((p) =>
    p && Number.isFinite(Number(p.id)) && typeof p.title === 'string'
      ? [{ id: Number(p.id), title: p.title, groupId: Number(p.groupId) || null, eg: !!p.eg,
          start: p.start || null, end: p.end || null, stage: p.stage || null,
          themes: Array.isArray(p.themes) ? p.themes.filter((t) => typeof t === 'string') : [],
          places: Array.isArray(p.places) ? p.places.filter((a) => a && (a.country || Number.isFinite(a.lat))) : [] }]
      : [])
  const events = (Array.isArray(o.events) ? o.events : []).flatMap((e) =>
    e && Number.isFinite(Number(e.id)) && typeof e.title === 'string' && !Number.isNaN(Date.parse(e.start))
      ? [{ id: Number(e.id), title: e.title, start: e.start, end: e.end || null, groupId: Number(e.groupId) || null, country: e.country || '' }]
      : [])
  return { generatedAt: typeof o.generatedAt === 'string' ? o.generatedAt : '', projects, events }
}

/** Curated hide-list: placeholder and test titles from the coalition data. Earth Guardians projects are never hidden. */
const JUNK = [
  /^this is my project$/i, /^public project$/i, /^has project/i, /^project test/i,
  /\btest(ing)?\b/i, /gift[\s-]*gard/i, /^cglass_/i, /^[a-z]+_[a-z0-9_]*\d{3,}$/i,
  /\bauto(matic|\s+workflow)\b/i, /^adils?\b/i, /^sagheers?\b/i,
]
export function isJunkTitle(title) {
  const t = String(title || '').trim()
  return !t || JUNK.some((re) => re.test(t))
}
export const isJunkProject = (p) => !p.eg && isJunkTitle(p.title)

export const groupUrl = (id) => `${OI_ORIGIN}/profile/group/${Math.trunc(Number(id))}`

export function countries(projects) {
  const m = new Map()
  for (const p of projects) for (const c of new Set(p.places.map((a) => a.country).filter(Boolean))) m.set(c, (m.get(c) || 0) + 1)
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
}
export function themes(projects) {
  const m = new Map()
  for (const p of projects) for (const t of new Set(p.themes)) m.set(t, (m.get(t) || 0) + 1)
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
}
export function filterProjects(projects, { q = '', country = '', theme = '', egOnly = false } = {}) {
  const s = q.trim().toLowerCase()
  return projects.filter((p) =>
    (!egOnly || p.eg) && (!country || p.places.some((a) => a.country === country)) && (!theme || p.themes.includes(theme)) &&
    (!s || `${p.title} ${p.themes.join(' ')} ${p.places.map((a) => a.country).join(' ')}`.toLowerCase().includes(s)))
}

/** Equirectangular position in percent for an SVG/CSS dot map; null when no coordinates. */
export function dotPosition(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null
  return { x: Math.round(((lon + 180) / 360) * 1000) / 10, y: Math.round(((90 - lat) / 180) * 1000) / 10 }
}
export function mapDots(projects) {
  return projects.flatMap((p) => p.places.flatMap((a) => {
    const pos = dotPosition(a.lat, a.lon)
    return pos ? [{ id: p.id, title: p.title, eg: p.eg, ...pos }] : []
  }))
}

export function upcoming(events, now = Date.now()) {
  return events.filter((e) => Date.parse(e.start) >= now).sort((a, b) => Date.parse(a.start) - Date.parse(b.start))
}

const ics = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')
/** One-hour calendar file; the source end dates are date-only and unreliable, so the end is start + 1h. */
export function eventIcs(e) {
  const start = Date.parse(e.start)
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Earth Guardians//Open Impact//EN', 'BEGIN:VEVENT',
    `UID:oi-event-${e.id}@earthguardians`, `DTSTAMP:${ics(start)}`, `DTSTART:${ics(start)}`, `DTEND:${ics(start + 3600000)}`,
    `SUMMARY:${esc(e.title)}`, `URL:${OI_ORIGIN}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
}

/** Equirectangular position on the cropped world outline (viewBox 1000 wide, lat0 at the top). Null without coordinates. */
export function mapXY(lat, lon, lat0 = 84, width = 1000) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null
  const k = width / 360
  return { x: Math.round((lon + 180) * k * 10) / 10, y: Math.round((lat0 - lat) * k * 10) / 10 }
}

export function normalizeCrews(raw) {
  const list = raw && typeof raw === 'object' && Array.isArray(raw.crews) ? raw.crews : []
  return list.flatMap((c, i) => c && Number.isFinite(c.lat) && Number.isFinite(c.lon) && typeof c.n === 'string' && c.n
    ? [{ id: i, name: c.n, country: typeof c.c === 'string' ? c.c : '', lat: c.lat, lon: c.lon, active: c.s !== 'inactive' }] : [])
}
export function crewCountries(crews) {
  const m = new Map()
  for (const c of crews) if (c.country) m.set(c.country, (m.get(c.country) || 0) + 1)
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
}
