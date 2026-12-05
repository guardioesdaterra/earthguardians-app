// Open Impact on the PWA. A static GitHub Pages site cannot call the OI API: the API host is behind
// Cloudflare and the user's OI session lives on another origin. So: read from a snapshot, hand off writes to the OI site.
// The snapshot is fetched in the browser (not baked in at build time), so a refreshed snapshot shows without a rebuild.
// Pure helpers live in web/utils/openimpact.mjs (auto-imported by Nuxt, unit-tested with node --test).
export function useOpenImpact() {
  const base = useRuntimeConfig().app.baseURL
  const raw = ref<unknown>(null)
  const pending = ref(true)
  const error = ref(false)
  onMounted(async () => {
    try {
      const r = await fetch(`${base}data/openimpact-snapshot.json`, { cache: 'no-cache' })
      if (!r.ok) throw new Error(String(r.status))
      raw.value = await r.json()
    } catch { error.value = true } finally { pending.value = false }
  })
  return { snapshot: computed(() => normalizeSnapshot(raw.value)), pending, error, joinUrl: oiJoinUrl, createUrl: oiCreateUrl }
}
