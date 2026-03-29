<script setup lang="ts">
import { useI18n } from 'vue-i18n'

defineProps<{
  tabs: Array<{ name: string; label: string; icon: string }>
  active: string
}>()

defineEmits<{
  navigate: [name: string]
}>()

const { t } = useI18n()
</script>

<template>
  <nav class="tab-bar">
    <button
      v-for="tab in tabs"
      :key="tab.name"
      class="tab-item"
      :class="{ active: active === tab.name }"
      @click="$emit('navigate', tab.name)"
    >
      <span class="tab-icon">{{ tab.icon }}</span>
      <span class="tab-label">{{ t(tab.label) }}</span>
    </button>
  </nav>
</template>

<style scoped>
.tab-bar {
  display: flex;
  background: var(--bg-secondary);
  border-top: 1px solid var(--bg-card);
  padding-bottom: var(--safe-bottom);
  flex-shrink: 0;
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 8px 4px;
  background: none;
  color: var(--text-muted);
  font-size: 10px;
  transition: color 0.2s;
}

.tab-item.active {
  color: var(--color-primary-light);
}

.tab-icon {
  font-size: 22px;
  line-height: 1;
}

.tab-label {
  font-weight: 500;
}
</style>
