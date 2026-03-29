<script setup lang="ts">
import { computed } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import TabBar from '@/components/TabBar.vue'

const route = useRoute()
const router = useRouter()

const tabs = [
  { name: 'child-home', label: 'nav.home', icon: '🏠' },
  { name: 'child-tasks', label: 'nav.tasks', icon: '📋' },
  { name: 'child-signin', label: 'nav.signin', icon: '📅' },
  { name: 'child-gacha', label: 'nav.gacha', icon: '🎁' },
  { name: 'child-profile', label: 'nav.profile', icon: '👤' },
]

const activeTab = computed(() => route.name as string)

function navigate(name: string) {
  router.push({ name })
}
</script>

<template>
  <div class="child-layout">
    <RouterView />
    <TabBar :tabs="tabs" :active="activeTab" @navigate="navigate" />
  </div>
</template>

<style scoped>
.child-layout {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
