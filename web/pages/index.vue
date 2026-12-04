<script setup lang="ts">
import { parseAppRoute } from '../utils/deeplinks'
import type { AppDestination } from '../utils/deeplinks'
const route = useRoute()
const ready = ref(false)
const destination = computed<AppDestination>(() => ready.value ? parseAppRoute(route.fullPath) : { screen: 'home' })
const screen = computed(() => destination.value.screen)
const nativeSlugValue = computed(() => destination.value.screen === 'section' ? nativeSlug(destination.value.argument) : undefined)
const framedUrl = computed(() => destination.value.screen === 'section' && isEgUrl(destination.value.argument) ? destination.value.argument : undefined)
const framedTitle = computed(() => { try { return decodeURIComponent(new URL(framedUrl.value || '').pathname.split('/').filter(Boolean).pop() || 'Earth Guardians').replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) } catch { return 'Earth Guardians' } })
const isDetail = computed(() => ['event', 'post', 'section'].includes(screen.value))
onMounted(() => { ready.value = true })
useHead({ title: 'Earth Guardians · for youth, by youth' })
</script>

<template>
  <HomePage v-if="screen === 'home'" />
  <EventsPage v-else-if="screen === 'events'" />
  <StoriesPage v-else-if="screen === 'stories'" />
  <MapsPage v-else-if="screen === 'maps'" />
  <MorePage v-else-if="screen === 'more'" />
  <SettingsPage v-else-if="screen === 'settings'" />
  <NotificationsPage v-else-if="screen === 'notifications'" />
  <DonatePage v-else-if="screen === 'donate'" />
  <NativePage v-else-if="nativeSlugValue" :slug="nativeSlugValue" />
  <FramedPage v-else-if="framedUrl" :url="framedUrl" :title="framedTitle" back-to="/more" />
  <QueryDestination v-else-if="isDetail" :destination="destination" />
  <HomePage v-else />
</template>
