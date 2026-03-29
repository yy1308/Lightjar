<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { TaskTemplate } from '@/types/database'

const props = defineProps<{
  task: TaskTemplate
  todayCount: number
  showActions?: boolean
}>()

defineEmits<{
  submit: []
  edit: []
  delete: []
}>()

const { t } = useI18n()

const canSubmit = props.task.daily_limit > props.todayCount
</script>

<template>
  <div class="task-card card">
    <div class="task-header">
      <span class="badge" :class="`badge-${task.tier.toLowerCase()}`">
        {{ t(`tasks.tier${task.tier}`) }}
      </span>
      <span class="task-title">{{ task.title }}</span>
    </div>

    <p v-if="task.description" class="task-desc">{{ task.description }}</p>

    <div class="task-rewards">
      <span class="currency currency-coin">
        {{ t('tasks.coinsReward', { n: task.coins_reward }) }}
      </span>
      <span v-if="task.stardust_reward > 0" class="currency currency-stardust">
        {{ t('tasks.stardustReward', { n: task.stardust_reward }) }}
      </span>
    </div>

    <div class="task-footer">
      <span class="task-limit">
        {{ t('tasks.dailyLimit', { done: todayCount, limit: task.daily_limit }) }}
      </span>

      <div v-if="showActions" class="task-actions">
        <button class="btn btn-primary btn-sm" :disabled="!canSubmit" @click="$emit('submit')">
          {{ t('tasks.submitTask') }}
        </button>
      </div>
      <div v-else class="task-actions">
        <button class="btn btn-secondary btn-sm" @click="$emit('edit')">
          {{ t('common.edit') }}
        </button>
        <button class="btn btn-danger btn-sm" @click="$emit('delete')">
          {{ t('common.delete') }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.task-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.task-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.task-title {
  font-weight: 600;
  font-size: 15px;
}

.task-desc {
  color: var(--text-secondary);
  font-size: 13px;
}

.task-rewards {
  display: flex;
  gap: 12px;
  font-size: 13px;
}

.task-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 4px;
}

.task-limit {
  color: var(--text-muted);
  font-size: 12px;
}

.task-actions {
  display: flex;
  gap: 8px;
}

.btn-sm {
  padding: 6px 14px;
  font-size: 13px;
  min-height: 32px;
}
</style>
