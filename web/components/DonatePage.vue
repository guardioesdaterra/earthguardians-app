<script setup lang="ts">
import { DONATE_URL } from '../utils/native'
// PayPal's checkout (reached from the Donate buttons on the official page) answered
// X-Frame-Options: SAMEORIGIN to curl, so it may refuse to load inside the frame:
// keep a direct PayPal link next to "Open in new page".
const PAYPAL_URL = 'https://www.paypal.com/donate/?hosted_button_id=M7KZ97WEXXEX2'
</script>

<template>
  <FramedPage :url="DONATE_URL" title="Donate" dock :extra-link="{ label: 'PayPal ↗', href: PAYPAL_URL }" />
</template>
