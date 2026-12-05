// Pure Open Impact helpers (plain JS so node --test can import them; Nuxt auto-imports web/utils).
export const OI_ORIGIN = 'https://impact.openfuturecoalition.org'

export function oiJoinUrl(groupId) {
  return `${OI_ORIGIN}/profile/group/${Math.trunc(Number(groupId))}`
}

/** Never throws; unknown shapes give an empty snapshot. */
export function normalizeSnapshot(raw) {
  const o = raw && typeof raw === 'object' ? raw : {}
  const groups = Array.isArray(o.groups) ? o.groups : []
  return {
    generatedAt: typeof o.generatedAt === 'string' ? o.generatedAt : '',
    orgMemberId: typeof o.orgMemberId === 'number' ? o.orgMemberId : undefined,
    groups: groups.flatMap((g) =>
      g && Number.isFinite(Number(g.id)) && typeof g.name === 'string'
        ? [{ id: Number(g.id), name: g.name, tagline: String(g.tagline ?? ''), isPublic: !!g.isPublic }]
        : []),
  }
}
