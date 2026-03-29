<script setup lang="ts">
import { computed } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import TabBar from '@/components/TabBar.vue'

const route = useRoute()
const router = useRouter()

const tabs = [
  { name: 'parent-dashboard', label: 'nav.dashboard', icon: '📊' },
  { name: 'parent-approvals', label: 'nav.approvals', icon: '✅' },
  { name: 'parent-tasks', label: 'nav.manage', icon: '📋' },
  { name: 'parent-gacha', label: 'nav.gacha', icon: '🎁' },
  { name: 'parent-settings', label: 'nav.settings', icon: '⚙️' },
]

const activeTab = computed(() => route.name as string)

function navigate(name: string) {
  router.push({ name })
}
</script>

<template>
  <div class="parent-layout">
    <RouterView />
    <TabBar :tabs="tabs" :active="activeTab" @navigate="navigate" />
  </div>
</template>

<style scoped>
.parent-layout {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
