<script setup lang="ts">
import { DONATE_URL } from '../utils/native'

// Official donate page, rendered in a frame. The site itself sends no framing
// restriction, but PayPal's checkout answered X-Frame-Options: SAMEORIGIN to curl.
// Browsers fire the frame load event even for blocked frames, so a failure cannot
// be detected; the "open in new page" button is therefore always visible, and
// the notice only covers a frame that never finishes loading.
const PAYPAL_URL = 'https://www.paypal.com/donate/?hosted_button_id=M7KZ97WEXXEX2'
const loaded = ref(false)
const slow = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
onMounted(() => { timer = setTimeout(() => { if (!loaded.value) slow.value = true }, 8000) })
onBeforeUnmount(() => { if (timer) clearTimeout(timer) })
function onLoad() { loaded.value = true; slow.value = false }
</script>

<template>
  <section class="donate-page" aria-label="Donate to Earth Guardians">
    <div class="donate-bar">
      <strong>Donate</strong>
      <span class="donate-actions">
        <a class="icon-action" :href="DONATE_URL" target="_blank" rel="noopener noreferrer">Open in new page ↗</a>
      </span>
    </div>
    <p v-if="slow" class="notice donate-notice" role="status">
      The donation page is taking long to load or was blocked inside the app.
      <a :href="DONATE_URL" target="_blank" rel="noopener noreferrer">Open it in a new page ↗</a>
    </p>
    <iframe class="donate-frame" :src="DONATE_URL" title="Donate to Earth Guardians" referrerpolicy="strict-origin-when-cross-origin" @load="onLoad"></iframe>
    <p class="donate-help">
      Payments finish on PayPal, which may refuse to load inside another page. If the frame is blank or stuck, use the buttons here.
      <a :href="PAYPAL_URL" target="_blank" rel="noopener noreferrer">Donate with PayPal ↗</a>
    </p>
  </section>
</template>
