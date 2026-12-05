<script setup lang="ts">
useHead({ title: 'Impact explorer · Earth Guardians' })
const base = useRuntimeConfig().app.baseURL
// Fetched in the browser: a build-time fetch of a static file baked an empty payload on Pages.
const data = ref<unknown>(null); const pending = ref(true); const error = ref(false)
onMounted(async () => {
  try {
    const r = await fetch(`${base}data/openimpact-ecosystem.json`, { cache: 'no-cache' })
    if (!r.ok) throw new Error(String(r.status))
    data.value = await r.json()
  } catch { error.value = true } finally { pending.value = false }
})
const eco = computed(() => normalizeEco(data.value))
const showJunk = ref(false)
const hiddenCount = computed(() => eco.value.projects.filter(isJunkProject).length)
const shown = computed(() => (showJunk.value ? eco.value.projects : eco.value.projects.filter(p => !isJunkProject(p))))
const q = ref(''); const country = ref(''); const theme = ref(''); const egOnly = ref(false)
const list = computed(() => filterProjects(shown.value, { q: q.value, country: country.value, theme: theme.value, egOnly: egOnly.value }))
const dots = computed(() => mapDots(list.value))
const nextEvents = computed(() => upcoming(eco.value.events).slice(0, 6))
const fmt = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
const placeOf = (p: any) => [...new Set(p.places.map((a: any) => a.country).filter(Boolean))].join(', ')
function downloadIcs(e: any) {
  const url = URL.createObjectURL(new Blob([eventIcs(e)], { type: 'text/calendar' }))
  const a = document.createElement('a'); a.href = url; a.download = `event-${e.id}.ics`; a.click(); URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="page-stack oi-x">
    <div class="page-heading"><div><span class="eyebrow">Open Impact × Earth Guardians</span><h1>Impact explorer</h1></div></div>
    <p class="notice">
      From a crew in a city to a project on the ground: Earth Guardians work sits inside a wider coalition on Open Impact.
      This is a saved copy of its public pages, not live. To join or create, go to Open Impact.
    </p>
    <p v-if="error" class="notice" role="alert">The saved data could not be loaded.</p>
    <p v-else-if="pending" class="notice" role="status">Loading…</p>
    <template v-else>
      <section class="settings-card oi-card" aria-labelledby="oi-map">
        <h2 id="oi-map" class="oi-h">Where projects are <small>{{ dots.length }} with a map point of {{ list.length }}</small></h2>
        <div class="oi-map" role="img" :aria-label="`Map with ${dots.length} project points`">
          <span v-for="(d, i) in dots" :key="i" class="oi-dot" :class="{ eg: d.eg }" :style="{ left: d.x + '%', top: d.y + '%' }" :title="d.title" />
        </div>
        <p class="oi-legend"><i class="oi-dot eg" /> Earth Guardians project · <i class="oi-dot" /> coalition project · <a :href="EG_MAPS_URL" target="_blank" rel="noopener noreferrer">Open EG-Maps ↗</a></p>
      </section>

      <div class="oi-filters">
        <input v-model="q" class="search-field" type="search" placeholder="Search projects, themes, countries…" aria-label="Search">
        <select v-model="country" aria-label="Country"><option value="">All countries</option><option v-for="[c, n] in countries(shown)" :key="c" :value="c">{{ c }} ({{ n }})</option></select>
        <select v-model="theme" aria-label="Theme"><option value="">All themes</option><option v-for="[t, n] in themes(shown).slice(0, 25)" :key="t" :value="t">{{ t }} ({{ n }})</option></select>
        <label class="oi-check"><input v-model="egOnly" type="checkbox"> Earth Guardians only</label>
        <label v-if="hiddenCount" class="oi-check"><input v-model="showJunk" type="checkbox"> Show test entries ({{ hiddenCount }} hidden)</label>
      </div>

      <section class="settings-card oi-card" aria-labelledby="oi-proj">
        <h2 id="oi-proj" class="oi-h">Projects <small>{{ list.length }}</small></h2>
        <a v-for="p in list.slice(0, 60)" :key="p.id" class="oi-row" :href="p.groupId ? groupUrl(p.groupId) : OI_ORIGIN" target="_blank" rel="noopener noreferrer">
          <span><strong>{{ p.title }}<em v-if="p.eg" class="oi-tag">EG</em></strong>
            <small>{{ placeOf(p) || 'Place not listed' }}<template v-if="p.themes.length"> · {{ p.themes.slice(0, 3).join(', ') }}</template></small></span>
          <span class="oi-go">Open ↗</span>
        </a>
        <p v-if="!list.length" class="oi-empty">No match. Try fewer filters.</p>
      </section>

      <section v-if="nextEvents.length" class="settings-card oi-card" aria-labelledby="oi-ev">
        <h2 id="oi-ev" class="oi-h">Coalition events coming up</h2>
        <div v-for="e in nextEvents" :key="e.id" class="oi-row">
          <span><strong>{{ e.title }}</strong><small>{{ fmt(e.start) }}</small></span>
          <button class="oi-go oi-btn" type="button" @click="downloadIcs(e)">Add to calendar</button>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.oi-card { padding: 4px 0; }
.oi-h { margin: 0; padding: 14px 18px 6px; font-size: 15px; }
.oi-h small { margin-left: 6px; color: var(--muted); font-weight: 500; }
.oi-map { position: relative; margin: 8px 18px; aspect-ratio: 2 / 1; border: 1px solid var(--line); border-radius: 14px; overflow: hidden;
  background: repeating-linear-gradient(0deg, transparent 0 24px, var(--line) 24px 25px), repeating-linear-gradient(90deg, transparent 0 24px, var(--line) 24px 25px); }
.oi-dot { position: absolute; width: 9px; height: 9px; margin: -4px 0 0 -4px; border-radius: 50%; background: var(--muted); opacity: .85; }
.oi-dot.eg { background: var(--green); width: 12px; height: 12px; margin: -6px 0 0 -6px; z-index: 1; }
.oi-legend { margin: 0; padding: 4px 18px 12px; font-size: 13px; color: var(--muted); }
.oi-legend .oi-dot { position: static; display: inline-block; margin: 0 4px 0 0; vertical-align: middle; }
.oi-filters { display: grid; gap: 8px; grid-template-columns: 1fr; }
.oi-filters select { min-height: 44px; border-radius: 13px; border: 1px solid var(--line); background: transparent; color: var(--ink); padding: 0 12px; }
.oi-check { display: flex; align-items: center; gap: 8px; min-height: 44px; font-size: 14px; }
.oi-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 18px; border-top: 1px solid var(--line); color: var(--ink); text-decoration: none; }
.oi-row strong { display: block; font-size: 15px; }
.oi-row small { display: block; margin-top: 2px; color: var(--muted); font-size: 13px; line-height: 1.4; }
.oi-tag { margin-left: 8px; padding: 1px 6px; border-radius: 6px; background: var(--green); color: #000; font-size: 11px; font-style: normal; }
.oi-go { flex: none; color: var(--green); font-size: 13px; font-weight: 600; }
.oi-btn { min-height: 44px; padding: 0 12px; border: 1px solid var(--line); border-radius: 13px; background: transparent; cursor: pointer; }
.oi-empty { padding: 12px 18px; color: var(--muted); }
@media (min-width: 720px) { .oi-filters { grid-template-columns: 2fr 1fr 1fr auto; } }
</style>
