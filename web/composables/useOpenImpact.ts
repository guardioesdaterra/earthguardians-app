// Open Impact on the PWA. A static GitHub Pages site cannot call the OI API: the API host is behind
// Cloudflare and the user's OI session lives on another origin. So: read from a snapshot, hand off writes to the OI site.
// Pure helpers live in web/utils/openimpact.mjs (auto-imported by Nuxt, unit-tested with node --test).
export async function useOpenImpact() {
  const base = useRuntimeConfig().app.baseURL
  const { data, pending, error } = await useFetch<unknown>(`${base}data/openimpact-snapshot.json`, { default: () => ({}) })
  return { snapshot: computed(() => normalizeSnapshot(data.value)), pending, error, joinUrl: oiJoinUrl, createUrl: oiCreateUrl }
}
