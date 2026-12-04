<script setup lang="ts">
import { nativePages, nativeSlug, isDonateUrl } from '../utils/native'
import type { NativeBlock } from '../utils/native'

const props = defineProps<{ slug: string }>()
const page = computed(() => nativePages[props.slug])
const base = useRuntimeConfig().app.baseURL.replace(/\/?$/, '/')
const officialUrl = computed(() => `https://www.earthguardians.org/${props.slug}`)
const hero = computed(() => page.value?.blocks[0]?.t === 'img' ? page.value.blocks[0] : undefined)
const body = computed<NativeBlock[]>(() => {
  const blocks = page.value?.blocks || []
  return hero.value ? blocks.slice(1) : blocks
})
const skippedCount = computed(() => Object.values(page.value?.skipped || {}).reduce((sum, n) => sum + n, 0))
const imageSrc = (file?: string) => `${base}native/${file}.webp`

function link(url?: string) {
  if (!url) return { external: true, href: '#' }
  if (isDonateUrl(url)) return { external: false, to: '/donate' }
  let host = ''
  try { host = new URL(url, 'https://www.earthguardians.org').hostname.replace(/^www\./, '') } catch { /* external */ }
  if (host === 'earthguardians.org' && !/^mailto:/.test(url)) {
    return { external: false, to: { path: '/', query: { page: 'section', u: url } } }
  }
  return { external: true, href: url }
}
useHead(() => ({ title: `${page.value?.title || 'Earth Guardians'} · Earth Guardians` }))
</script>

<template>
  <section v-if="page" class="detail-page native-page">
    <div class="detail-toolbar">
      <NuxtLink class="back-link" to="/more">← More</NuxtLink>
      <a class="icon-action" :href="officialUrl" target="_blank" rel="noopener noreferrer">Open official ↗</a>
    </div>
    <header class="native-hero">
      <img v-if="hero" class="native-hero-image" :src="imageSrc(hero.f)" :width="hero.w" :height="hero.h" :alt="hero.alt || ''">
      <div class="native-hero-copy">
        <span class="eyebrow">Earth Guardians</span>
        <h1>{{ page.title }}</h1>
        <p v-if="page.desc">{{ page.desc }}</p>
      </div>
    </header>
    <div class="native-body">
      <template v-for="(block, index) in body" :key="index">
        <h2 v-if="block.t === 'h' && (block.l || 2) <= 1" class="native-h1">{{ block.x }}</h2>
        <h3 v-else-if="block.t === 'h'" class="native-h2">{{ block.x }}</h3>
        <p v-else-if="block.t === 'p'" class="native-p">{{ block.x }}</p>
        <ul v-else-if="block.t === 'ul'" class="native-list"><li v-for="item in block.items" :key="item">{{ item }}</li></ul>
        <blockquote v-else-if="block.t === 'q'" class="native-quote">{{ block.x }}</blockquote>
        <figure v-else-if="block.t === 'img'" class="native-figure">
          <img :src="imageSrc(block.f)" :width="block.w" :height="block.h" :alt="block.alt || ''" loading="lazy">
        </figure>
        <div v-else-if="block.t === 'cards'" class="native-cards">
          <figure v-for="card in block.items" :key="card.f + card.cap" class="native-card">
            <img :src="imageSrc(card.f)" :width="card.w" :height="card.h" :alt="card.alt || card.cap" loading="lazy">
            <figcaption>{{ card.cap }}</figcaption>
          </figure>
        </div>
        <template v-else-if="block.t === 'btn'">
          <a v-if="link(block.u).external" class="button-primary native-cta" :href="link(block.u).href" target="_blank" rel="noopener noreferrer">{{ block.x }} ↗</a>
          <NuxtLink v-else class="button-primary native-cta" :to="link(block.u).to">{{ block.x }}</NuxtLink>
        </template>
      </template>
    </div>
    <p v-if="skippedCount" class="notice native-note">Some interactive parts of this page (forms, calendars or videos) are only on the website. <a :href="officialUrl" target="_blank" rel="noopener noreferrer">Open the full page ↗</a></p>
  </section>
</template>
