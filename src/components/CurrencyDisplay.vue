<script setup lang="ts">
defineProps<{
  coins: number
  stardust: number
  compact?: boolean
}>()
</script>

<template>
  <div class="currency-display" :class="{ compact }">
    <span class="currency currency-coin">
      <span class="icon">&#x1FA99;</span>
      <span>{{ coins }}</span>
    </span>
    <span class="currency currency-stardust">
      <span class="icon">&#x2728;</span>
      <span>{{ stardust }}</span>
    </span>
  </div>
</template>

<style scoped>
.currency-display {
  display: flex;
  gap: 16px;
  align-items: center;
}

.currency-display.compact {
  gap: 10px;
  font-size: 13px;
}

.currency {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-weight: 600;
}

.currency-coin { color: var(--color-secondary); }
.currency-stardust { color: var(--color-primary-light); }

.icon {
  font-size: 1.1em;
}
</style>
