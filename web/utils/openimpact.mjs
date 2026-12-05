// Pure Open Impact helpers (plain JS so node --test can import them; Nuxt auto-imports web/utils).
export const OI_ORIGIN = 'https://impact.openfuturecoalition.org'

export function oiJoinUrl(groupId) {
  return `${OI_ORIGIN}/profile/group/${Math.trunc(Number(groupId))}`
}

const str = (v) => (typeof v === 'string' ? v : '')
const firstStr = (o, keys) => { for (const k of keys) if (str(o[k]).trim()) return str(o[k]).trim(); return '' }

/** Only links on the OpenImpact origin are kept. */
export function safeOiUrl(u) {
  try { const x = new URL(String(u)); return x.origin === OI_ORIGIN ? x.href : '' } catch { return '' }
}
export function oiCreateUrl() { return OI_ORIGIN }

/** Never throws; unknown shapes give an empty snapshot. */
export function normalizeSnapshot(raw) {
  const o = raw && typeof raw === 'object' ? raw : {}
  const list = (v) => (Array.isArray(v) ? v : [])
  const groups = list(o.groups).flatMap((g) => {
    if (!g || typeof g !== 'object') return []
    const id = Number(g.id ?? g.groupId ?? g.GroupID)
    const name = firstStr(g, ['name', 'Groupname', 'title'])
    if (!Number.isFinite(id) || !name) return []
    return [{ id, name, tagline: firstStr(g, ['tagline', 'BriefDescription', 'description']), isPublic: !!(g.isPublic ?? g.IsPublic) }]
  })
  const projects = list(o.projects).flatMap((p, idx) => {
    if (!p || typeof p !== 'object') return []
    const name = firstStr(p, ['name', 'title'])
    if (!name) return []
    const id = Number(p.id ?? p.projectId)
    const gid = Number(p.groupId)
    const url = safeOiUrl(p.url) || (Number.isFinite(gid) ? oiJoinUrl(gid) : '')
    return [{ id: Number.isFinite(id) ? id : -(idx + 1), name, description: firstStr(p, ['description', 'tagline', 'summary']), url }]
  })
  return {
    generatedAt: str(o.generatedAt),
    orgMemberId: typeof o.orgMemberId === 'number' ? o.orgMemberId : undefined,
    groups,
    projects,
  }
}
