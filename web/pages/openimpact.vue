<script setup lang="ts">
useHead({ title: 'Open Impact · Earth Guardians' })
const { snapshot, pending, error, joinUrl, createUrl } = useOpenImpact()
const q = ref('')
const match = (t: string) => t.toLowerCase().includes(q.value.trim().toLowerCase())
const groups = computed(() => snapshot.value.groups.filter(g => match(`${g.name} ${g.tagline}`)))
const projects = computed(() => snapshot.value.projects.filter(p => match(`${p.name} ${p.description}`)))
const updated = computed(() => {
  const d = new Date(snapshot.value.generatedAt)
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10)
})
const empty = computed(() => !snapshot.value.groups.length && !snapshot.value.projects.length)
</script>

<template>
  <div class="page-stack oi-page">
    <div class="page-heading">
      <div><span class="eyebrow">Open Impact</span><h1>Groups &amp; projects</h1></div>
    </div>
    <p class="notice">
      This list is a saved copy of public Open Impact pages<span v-if="updated"> from {{ updated }}</span>. It is not live.
      To join, create or edit anything, use the Open Impact site.
    </p>
    <p v-if="error" class="notice" role="alert">The saved list could not be loaded. You can still open Open Impact below.</p>
    <p class="oi-actions">
      <a class="button-secondary oi-btn" :href="createUrl()" target="_blank" rel="noopener noreferrer">Open Open Impact ↗</a>
      <NuxtLink class="button-secondary oi-btn" to="/openimpact-explore">Explore the coalition →</NuxtLink>
    </p>
    <p v-if="pending" class="notice" role="status">Loading the saved list…</p>
    <div v-else-if="empty" class="feed-empty-state" role="status">
      <strong>No saved entries yet</strong><span>The saved copy is empty. Open Open Impact to see groups and projects.</span>
    </div>
    <template v-else>
      <input v-model="q" class="search-field" type="search" placeholder="Search groups and projects…" aria-label="Search groups and projects">
      <section v-if="groups.length" class="settings-card oi-card" aria-labelledby="oi-groups">
        <h2 id="oi-groups" class="oi-h">Groups <small>{{ groups.length }}</small></h2>
        <a v-for="g in groups" :key="g.id" class="oi-row" :href="joinUrl(g.id)" target="_blank" rel="noopener noreferrer" data-oi="group">
          <span><strong>{{ g.name }}</strong><small v-if="g.tagline">{{ g.tagline }}</small></span>
          <span class="oi-go">{{ g.isPublic ? 'Join ↗' : 'View ↗' }}</span>
        </a>
      </section>
      <section v-if="projects.length" class="settings-card oi-card" aria-labelledby="oi-projects">
        <h2 id="oi-projects" class="oi-h">Projects <small>{{ projects.length }}</small></h2>
        <component :is="p.url ? 'a' : 'div'" v-for="p in projects" :key="p.id" class="oi-row" :href="p.url || undefined" :target="p.url ? '_blank' : undefined" rel="noopener noreferrer" data-oi="project">
          <span><strong>{{ p.name }}</strong><small v-if="p.description">{{ p.description }}</small></span>
          <span v-if="p.url" class="oi-go">Group ↗</span>
        </component>
      </section>
      <div v-if="!groups.length && !projects.length" class="feed-empty-state" role="status"><strong>No matches</strong><span>Try a different phrase.</span></div>
    </template>
  </div>
</template>

<style scoped>
.oi-actions { display: flex; flex-wrap: wrap; gap: 10px; margin: 0; }
.oi-btn { display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border: 1px solid var(--line); border-radius: 13px; text-decoration: none; }
.oi-card { padding: 4px 0; }
.oi-h { margin: 0; padding: 14px 18px 6px; font-size: 15px; }
.oi-h small { margin-left: 6px; color: var(--muted); font-weight: 500; }
.oi-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 18px; border-top: 1px solid var(--line); color: var(--ink); text-decoration: none; }
.oi-row strong { display: block; font-size: 15px; }
.oi-row small { display: block; margin-top: 2px; color: var(--muted); font-size: 13px; line-height: 1.4; }
.oi-go { flex: none; color: var(--green); font-size: 13px; font-weight: 600; }
</style>
