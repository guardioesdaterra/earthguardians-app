<script setup lang="ts">
import { nativePages, isDonateUrl } from '../utils/native'

const props = defineProps<{ slug: string }>()
const page = computed(() => nativePages[props.slug])
const base = useRuntimeConfig().app.baseURL.replace(/\/?$/, '/')
const officialUrl = computed(() => `https://www.earthguardians.org/${props.slug}`)
const skippedCount = computed(() => Object.values(page.value?.skipped || {}).reduce((sum, n) => sum + n, 0))
const imageSrc = (file?: string) => `${base}native/${file}.webp`
const fontCss = `
@font-face{font-family:'Permanent Marker';font-display:swap;src:url(${base}fonts/PermanentMarker.ttf) format('truetype')}
@font-face{font-family:'Open Sans';font-weight:400;font-display:swap;src:url(${base}fonts/OpenSans-400.ttf) format('truetype')}
@font-face{font-family:'Open Sans';font-weight:600;font-display:swap;src:url(${base}fonts/OpenSans-600.ttf) format('truetype')}
@font-face{font-family:'Open Sans';font-weight:700;font-display:swap;src:url(${base}fonts/OpenSans-700.ttf) format('truetype')}`
useHead(() => ({ title: `${page.value?.title || 'Earth Guardians'} · Earth Guardians`, style: [{ key: 'native-fonts', innerHTML: fontCss }] }))

function link(url?: string) {
  if (!url) return { external: true, href: '#' }
  if (isDonateUrl(url)) return { external: false, to: '/donate' }
  let host = ''
  try { host = new URL(url, 'https://www.earthguardians.org').hostname.replace(/^www\./, '') } catch { /* external */ }
  if (host === 'earthguardians.org' && !/^mailto:/.test(url)) return { external: false, to: { path: '/', query: { page: 'section', u: url } } }
  return { external: true, href: url }
}
function split(caption?: string) {
  const text = caption || ''
  const i = text.indexOf(',')
  return i > 0 ? { name: text.slice(0, i + 1), role: text.slice(i + 1).trim() } : { name: text, role: '' }
}
const solid = (text?: string, url?: string) => isDonateUrl(url) || /^(donate|join|book|sign up)/i.test(text || '')
const patternVars = computed(() => ({ '--native-pattern': `url(${base}patterns/${Object.keys(nativePages).indexOf(props.slug) % 2 ? 'leaves' : 'topo'}-light.svg)` }))
const logoSrc = `${base}official-home/eg_brand_mark_on_dark.png`
</script>

<template>
  <section v-if="page" class="native-page" :style="patternVars">
    <div class="native-bar">
      <NuxtLink to="/more" aria-label="Back to More">← More</NuxtLink>
      <span class="native-wordmark"><img :src="logoSrc" alt="">Earth Guardians</span>
      <a :href="officialUrl" target="_blank" rel="noopener noreferrer">Website ↗</a>
    </div>
    <header class="native-hero">
      <img v-if="page.hero" class="native-hero-image" :src="imageSrc(page.hero.f)" :width="page.hero.w" :height="page.hero.h" alt="">
      <div>
        <p v-if="page.eyebrow" class="native-eyebrow">{{ page.eyebrow }}</p>
        <h1>{{ page.heading }}</h1>
      </div>
    </header>
    <div class="native-body">
      <template v-for="(block, index) in page.blocks" :key="index">
        <h2 v-if="block.t === 'h' && (block.l || 2) <= 1" class="native-h1">{{ block.x }}</h2>
        <h3 v-else-if="block.t === 'h' && block.l === 2" class="native-h2">{{ block.x }}</h3>
        <h4 v-else-if="block.t === 'h'" class="native-h3">{{ block.x }}</h4>
        <p v-else-if="block.t === 'p'" class="native-p">{{ block.x }}</p>
        <ul v-else-if="block.t === 'ul'" class="native-list"><li v-for="item in block.items" :key="item">{{ item }}</li></ul>
        <blockquote v-else-if="block.t === 'q'" class="native-quote">{{ block.x }}</blockquote>
        <hr v-else-if="block.t === 'hr'" class="native-hr">
        <div v-else-if="block.t === 'marq'" class="native-marquee" aria-hidden="true"><span>{{ block.x }}</span></div>
        <figure v-else-if="block.t === 'img'" class="native-figure">
          <img :src="imageSrc(block.f)" :width="block.w" :height="block.h" :alt="block.alt || ''" loading="lazy">
        </figure>
        <div v-else-if="block.t === 'cards'" class="native-cards">
          <figure v-for="card in block.items" :key="card.f + card.cap" class="native-card">
            <img :src="imageSrc(card.f)" :width="card.w" :height="card.h" :alt="card.cap" loading="lazy">
            <figcaption><b>{{ split(card.cap).name }}</b><span v-if="split(card.cap).role">{{ split(card.cap).role }}</span></figcaption>
          </figure>
        </div>
        <div v-else-if="block.t === 'acc'" class="native-acc" :class="{ 'native-acc--marker': slug === 'eg-resources' }">
          <details v-for="item in block.items" :key="item.x">
            <summary>{{ item.x }}</summary>
            <div class="native-acc-body">
              <p v-for="text in item.p" :key="text">{{ text }}</p>
              <template v-for="a in item.a" :key="a.href + a.x">
                <a v-if="link(a.href).external" :href="link(a.href).href" target="_blank" rel="noopener noreferrer">{{ a.x }} ↗</a>
                <NuxtLink v-else :to="link(a.href).to">{{ a.x }} →</NuxtLink>
              </template>
            </div>
          </details>
        </div>
        <template v-else-if="block.t === 'btn'">
          <a v-if="link(block.u).external" class="native-cta" :class="{ 'native-cta--solid': solid(block.x, block.u) }" :href="link(block.u).href" target="_blank" rel="noopener noreferrer">{{ block.x }} ↗</a>
          <NuxtLink v-else class="native-cta" :class="{ 'native-cta--solid': solid(block.x, block.u) }" :to="link(block.u).to">{{ block.x }}</NuxtLink>
        </template>
      </template>
    </div>
    <p v-if="skippedCount" class="native-note">Some interactive parts of this page (forms, calendars or videos) are only on the website. <a :href="officialUrl" target="_blank" rel="noopener noreferrer"><b>Open the full page ↗</b></a></p>
  </section>
</template>
