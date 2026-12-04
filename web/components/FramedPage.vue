<script setup lang="ts">
// Official earthguardians.org page rendered in a full-height frame.
// Browsers still fire the frame "load" event when a page is blocked, so a block cannot be
// detected from code: the "Open in new page" button is always visible, and the notice only
// covers a frame that never finishes loading.
const props = defineProps<{ url: string, title: string, dock?: boolean, backTo?: string, extraLink?: { label: string, href: string } }>()
const loaded = ref(false)
const slow = ref(false)
const fullscreen = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
function arm() {
  loaded.value = false; slow.value = false
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => { if (!loaded.value) slow.value = true }, 8000)
}
onMounted(arm)
watch(() => props.url, arm)
onBeforeUnmount(() => { if (timer) clearTimeout(timer) })
function onLoad() { loaded.value = true; slow.value = false }
function onKey(event: KeyboardEvent) { if (event.key === 'Escape') fullscreen.value = false }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <section class="framed-page" :class="{ 'framed-page--dock': dock, 'framed-page--full': fullscreen }" :aria-label="title">
    <div class="framed-bar">
      <NuxtLink v-if="backTo" class="framed-back" :to="backTo" aria-label="Back">←</NuxtLink>
      <strong class="framed-title">{{ title }}</strong>
      <span class="framed-actions">
        <a class="framed-pill" :href="url" target="_blank" rel="noopener noreferrer">Open in new page ↗</a>
        <button class="framed-pill" type="button" :aria-pressed="fullscreen" @click="fullscreen = !fullscreen">{{ fullscreen ? 'Exit full screen' : 'Full screen' }}</button>
        <a v-if="extraLink" class="framed-pill" :href="extraLink.href" target="_blank" rel="noopener noreferrer">{{ extraLink.label }}</a>
      </span>
    </div>
    <p v-if="slow" class="framed-notice" role="status">Taking long, or blocked inside the app. <a :href="url" target="_blank" rel="noopener noreferrer">Open it in a new page ↗</a></p>
    <iframe class="framed-frame" :src="url" :title="title" referrerpolicy="strict-origin-when-cross-origin" @load="onLoad"></iframe>
  </section>
</template>
