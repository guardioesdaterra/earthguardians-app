<script setup lang="ts">
useHead({ title: 'Earth Guardians on Open Impact' })
const base = useRuntimeConfig().app.baseURL
// Everything is fetched in the browser (a build-time fetch of a static file baked an empty payload on Pages).
const eco = ref<any>(normalizeEco(null)); const crews = ref<any[]>([]); const group = ref<any>(null)
const outline = ref<{ w: number, h: number, d: string } | null>(null)
const pending = ref(true); const error = ref(false)
async function load(name: string) { const r = await fetch(`${base}data/${name}`, { cache: 'no-cache' }); if (!r.ok) throw new Error(name); return r.json() }
onMounted(async () => {
  try {
    const [o, e, c, s] = await Promise.all([load('world-outline.json'), load('openimpact-ecosystem.json'), load('eg-crews.json'), load('openimpact-snapshot.json')])
    outline.value = o; eco.value = normalizeEco(e); crews.value = normalizeCrews(c); group.value = normalizeSnapshot(s).groups[0] || null
  } catch { error.value = true } finally { pending.value = false }
})
const egProjects = computed(() => eco.value.projects.filter((p: any) => p.eg))
const coalition = computed(() => eco.value.projects.filter((p: any) => !p.eg))
const activeCrews = computed(() => crews.value.filter(c => c.active))
const crewCountryList = computed(() => crewCountries(crews.value))

const showCoalition = ref(false)
const showJunk = ref(false)
const q = ref(''); const country = ref('')
const hiddenCount = computed(() => coalition.value.filter(isJunkProject).length)
const coalitionShown = computed(() => filterProjects(showJunk.value ? coalition.value : coalition.value.filter((p: any) => !isJunkProject(p)), { q: q.value }))
const nextEvents = computed(() => upcoming(eco.value.events).slice(0, 6))

const selected = ref<any>(null)
const crewsShown = computed(() => (country.value ? crews.value.filter(c => c.country === country.value) : crews.value))
const crewDots = computed(() => crewsShown.value.flatMap(c => { const p = mapXY(c.lat, c.lon); return p ? [{ ...c, ...p }] : [] }))
const egDots = computed(() => egProjects.value.flatMap((p: any) => p.places.flatMap((a: any) => { const m = mapXY(a.lat, a.lon); return m ? [{ title: p.title, groupId: p.groupId, ...m }] : [] })))
const coalDots = computed(() => (showCoalition.value ? coalitionShown.value.flatMap((p: any) => p.places.flatMap((a: any) => { const m = mapXY(a.lat, a.lon); return m ? [{ title: p.title, ...m }] : [] })) : []))
const placeOf = (p: any) => [...new Set(p.places.map((a: any) => a.country).filter(Boolean))].join(', ') || 'Place not listed'
const fmt = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
function downloadIcs(e: any) {
  const url = URL.createObjectURL(new Blob([eventIcs(e)], { type: 'text/calendar' }))
  const a = document.createElement('a'); a.href = url; a.download = `event-${e.id}.ics`; a.click(); URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="page-stack oi-x">
    <section v-if="group" class="iyi" aria-labelledby="iyi-title" data-oi="group">
      <img class="iyi-photo" :src="`${base}official-home/eg_home_youth_gathering.jpg`" alt="Young Indigenous leaders at an Earth Guardians gathering" fetchpriority="high">
      <div class="iyi-shade" />
      <div class="iyi-body">
        <span class="iyi-badge">Open Impact · {{ group.isPublic ? 'Public group' : 'Group' }}</span>
        <h1 id="iyi-title" class="iyi-title">{{ group.name }}</h1>
        <p class="iyi-tag">{{ group.tagline }}</p>
        <a class="iyi-cta" :href="oiJoinUrl(group.id)" target="_blank" rel="noopener noreferrer" data-oi="iyi-join">Join the group on Open Impact ↗</a>
      </div>
    </section>
    <div class="page-heading"><div><span class="eyebrow">Open Impact</span><component :is="group ? 'h2' : 'h1'">Earth Guardians, on the map</component></div></div>
    <p class="notice">
      Our crews around the world and our projects on Open Impact. This is a saved copy of public pages, not live.
      To join or create anything, go to Open Impact.
    </p>
    <p v-if="error" class="notice" role="alert">The saved data could not be loaded. You can still open Open Impact.</p>
    <p v-else-if="pending" class="notice" role="status">Loading…</p>
    <template v-else>
      <section class="oi-stats" aria-label="Earth Guardians in numbers">
        <div><strong data-oi="stat-crews">{{ activeCrews.length }}</strong><span>active crews</span></div>
        <div><strong>{{ crewCountryList.length }}</strong><span>countries</span></div>
        <div><strong>{{ egProjects.length }}</strong><span>projects on Open Impact</span></div>
      </section>

      <section class="settings-card oi-card" aria-labelledby="oi-map">
        <h2 id="oi-map" class="oi-h">Where our crews are <small>{{ crewDots.length }} on the map</small></h2>
        <div class="oi-mapwrap">
          <svg v-if="outline" class="oi-svg" :viewBox="`0 0 ${outline.w} ${outline.h}`" role="group" aria-label="World map of Earth Guardians crews and projects" data-oi="map">
            <path class="oi-land" :d="outline.d" />
            <circle v-for="d in coalDots" :key="'k' + d.x + d.y + d.title" class="oi-pt oi-pt--coal" :cx="d.x" :cy="d.y" r="2.4" />
            <circle v-for="d in crewDots" :key="'c' + d.id" class="oi-pt" :class="d.active ? 'oi-pt--crew' : 'oi-pt--off'" :cx="d.x" :cy="d.y" r="3.4"
              tabindex="0" role="button" :aria-label="`${d.name}, ${d.country}`" @click="selected = { title: d.name, sub: d.country + (d.active ? '' : ' (inactive)') }" @keydown.enter="selected = { title: d.name, sub: d.country }" />
            <g v-for="d in egDots" :key="'p' + d.title" tabindex="0" role="button" :aria-label="d.title" @click="selected = { title: d.title, sub: 'Open Impact project', href: groupUrl(d.groupId) }">
              <circle class="oi-pt oi-pt--proj-ring" :cx="d.x" :cy="d.y" r="8" /><circle class="oi-pt oi-pt--proj" :cx="d.x" :cy="d.y" r="4.2" />
            </g>
          </svg>
          <div v-else class="oi-empty">Map outline not available.</div>
        </div>
        <p class="oi-pick" role="status">
          <template v-if="selected"><strong>{{ selected.title }}</strong> · {{ selected.sub }}<a v-if="selected.href" :href="selected.href" target="_blank" rel="noopener noreferrer"> Open ↗</a></template>
          <template v-else>Tap a dot to see the crew.</template>
        </p>
        <p class="oi-legend"><i class="oi-key oi-key--crew" /> active crew · <i class="oi-key oi-key--off" /> inactive · <i class="oi-key oi-key--proj" /> Open Impact project<template v-if="showCoalition"> · <i class="oi-key oi-key--coal" /> other organisations</template> · <a :href="EG_MAPS_URL" target="_blank" rel="noopener noreferrer">Open EG-Maps ↗</a></p>
        <div class="oi-filters"><select v-model="country" aria-label="Country"><option value="">All countries</option><option v-for="[c, n] in crewCountryList" :key="c" :value="c">{{ c }} ({{ n }})</option></select></div>
        <div v-if="country" class="oi-crewlist"><span v-for="c in crewsShown" :key="c.id" class="oi-chip">{{ c.name }}</span></div>
      </section>

      <section class="settings-card oi-card" aria-labelledby="oi-eg">
        <h2 id="oi-eg" class="oi-h">Our projects on Open Impact</h2>
        <a v-for="p in egProjects" :key="p.id" class="oi-row" :href="p.groupId ? groupUrl(p.groupId) : OI_ORIGIN" target="_blank" rel="noopener noreferrer" data-oi="project">
          <span><strong>{{ p.title }}</strong><small>{{ placeOf(p) }}<template v-if="p.start"> · from {{ p.start.slice(0, 4) }}</template></small></span><span class="oi-go">Open ↗</span>
        </a>
        <p v-if="!egProjects.length" class="oi-empty">No saved Earth Guardians entries.</p>
      </section>

      <section class="settings-card oi-card oi-opt" aria-labelledby="oi-more">
        <h2 id="oi-more" class="oi-h">Wider coalition</h2>
        <label class="oi-check"><input v-model="showCoalition" type="checkbox" data-oi="coalition-toggle"> Also show projects by other organisations on Open Impact ({{ coalition.length - hiddenCount }})</label>
        <template v-if="showCoalition">
          <p class="oi-empty">These are not Earth Guardians projects. They belong to other organisations in the same coalition.</p>
          <div class="oi-filters"><input v-model="q" class="search-field" type="search" placeholder="Search coalition projects…" aria-label="Search coalition projects">
            <label v-if="hiddenCount" class="oi-check"><input v-model="showJunk" type="checkbox"> Show test entries ({{ hiddenCount }} hidden)</label></div>
          <a v-for="p in coalitionShown.slice(0, 40)" :key="p.id" class="oi-row" :href="p.groupId ? groupUrl(p.groupId) : OI_ORIGIN" target="_blank" rel="noopener noreferrer" data-oi="coalition">
            <span><strong>{{ p.title }}</strong><small>{{ placeOf(p) }}</small></span><span class="oi-go">Open ↗</span>
          </a>
          <h3 v-if="nextEvents.length" class="oi-h3">Coalition events coming up</h3>
          <div v-for="e in nextEvents" :key="e.id" class="oi-row">
            <span><strong>{{ e.title }}</strong><small>{{ fmt(e.start) }}</small></span>
            <button class="oi-go oi-btn" type="button" @click="downloadIcs(e)">Add to calendar</button>
          </div>
        </template>
      </section>
    </template>
  </div>
</template>

<style scoped>
.iyi { position: relative; isolation: isolate; overflow: hidden; border-radius: 24px; min-height: 380px; display: flex; align-items: flex-end; background: var(--surface-2); }
.iyi-photo { position: absolute; inset: 0; z-index: -2; width: 100%; height: 100%; object-fit: cover; object-position: 70% 30%; }
.iyi-shade { position: absolute; inset: 0; z-index: -1; background: linear-gradient(180deg, rgba(0,0,0,.15) 0%, rgba(0,0,0,.55) 45%, rgba(0,0,0,.92) 100%); }
.iyi-body { padding: 24px 22px 22px; color: #fff; max-width: 760px; }
.iyi-badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: var(--green); color: #000; font-size: 12px; font-weight: 700; letter-spacing: .02em; }
.iyi-title { margin: 12px 0 8px; font-size: clamp(28px, 6vw, 44px); line-height: 1.05; color: #fff; }
.iyi-tag { margin: 0 0 16px; font-size: 14px; line-height: 1.5; color: rgba(255,255,255,.9); display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
.iyi-cta { display: inline-flex; align-items: center; min-height: 48px; padding: 0 20px; border-radius: 999px; background: var(--green); color: #000; font-weight: 700; text-decoration: none; }
@media (min-width: 720px) { .iyi { min-height: 460px; } .iyi-body { padding: 36px; } .iyi-tag { font-size: 16px; -webkit-line-clamp: 5; } }
.oi-card { padding: 4px 0; }
.oi-h { margin: 0; padding: 14px 18px 6px; font-size: 15px; }
.oi-h small { margin-left: 6px; color: var(--muted); font-weight: 500; }
.oi-h3 { margin: 0; padding: 14px 18px 6px; font-size: 14px; border-top: 1px solid var(--line); }
.oi-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.oi-stats div { padding: 14px 12px; border: 1px solid var(--line); border-radius: 18px; background: var(--surface); text-align: center; }
.oi-stats strong { display: block; font-size: 28px; line-height: 1.1; color: var(--green); }
.oi-stats span { display: block; margin-top: 4px; font-size: 12px; color: var(--muted); }
.oi-mapwrap { margin: 8px 14px; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; background: var(--surface-2); }
.oi-svg { display: block; width: 100%; height: auto; }
.oi-land { fill: color-mix(in srgb, var(--muted) 28%, transparent); stroke: var(--line); stroke-width: .6; }
.oi-pt { cursor: pointer; outline: none; }
.oi-pt--crew { fill: var(--green); stroke: var(--surface); stroke-width: 1; }
.oi-pt--off { fill: none; stroke: var(--green); stroke-width: 1.2; opacity: .7; }
.oi-pt--coal { fill: var(--muted); opacity: .7; cursor: default; }
.oi-pt--proj { fill: #ff9f0a; stroke: var(--surface); stroke-width: 1.2; }
.oi-pt--proj-ring { fill: none; stroke: #ff9f0a; stroke-width: 1.4; opacity: .6; }
.oi-pt:focus-visible { stroke: var(--ink); stroke-width: 2; }
.oi-pick { margin: 0; padding: 8px 18px 0; min-height: 28px; font-size: 14px; }
.oi-legend { margin: 0; padding: 4px 18px 12px; font-size: 13px; color: var(--muted); }
.oi-key { display: inline-block; width: 10px; height: 10px; margin: 0 4px 0 0; border-radius: 50%; vertical-align: middle; }
.oi-key--crew { background: var(--green); } .oi-key--off { border: 1.5px solid var(--green); } .oi-key--proj { background: #ff9f0a; } .oi-key--coal { background: var(--muted); }
.oi-filters { display: grid; gap: 8px; grid-template-columns: 1fr; padding: 0 18px 10px; }
.oi-filters select { min-height: 44px; border-radius: 13px; border: 1px solid var(--line); background: transparent; color: var(--ink); padding: 0 12px; }
.oi-crewlist { display: flex; flex-wrap: wrap; gap: 6px; padding: 0 18px 14px; }
.oi-chip { padding: 4px 10px; border: 1px solid var(--line); border-radius: 999px; font-size: 13px; }
.oi-check { display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 18px; font-size: 14px; }
.oi-filters .oi-check { padding: 0; }
.oi-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 18px; border-top: 1px solid var(--line); color: var(--ink); text-decoration: none; }
.oi-row strong { display: block; font-size: 15px; }
.oi-row small { display: block; margin-top: 2px; color: var(--muted); font-size: 13px; line-height: 1.4; }
.oi-go { flex: none; color: var(--green); font-size: 13px; font-weight: 600; }
.oi-btn { min-height: 44px; padding: 0 12px; border: 1px solid var(--line); border-radius: 13px; background: transparent; cursor: pointer; }
.oi-empty { padding: 8px 18px; color: var(--muted); font-size: 13px; }
</style>
