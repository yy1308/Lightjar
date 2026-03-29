<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { TaskSubmission, TaskTemplate } from '@/types/database'

defineProps<{
  submission: TaskSubmission
  template?: TaskTemplate
  showReview?: boolean
}>()

defineEmits<{
  approve: [bonusStardust: number]
  reject: []
}>()

const { t } = useI18n()

function formatTime(iso: string) {
  return new Date(iso).toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>

<template>
  <div class="submission-card card">
    <div class="sub-header">
      <span class="badge" :class="`badge-${submission.status}`">
        {{ t(`tasks.${submission.status}`) }}
      </span>
      <span class="sub-title">{{ template?.title ?? '...' }}</span>
      <span class="sub-time">{{ formatTime(submission.created_at) }}</span>
    </div>

    <p v-if="submission.note" class="sub-note">{{ submission.note }}</p>

    <div v-if="showReview && submission.status === 'pending'" class="sub-actions">
      <button class="btn btn-success btn-sm" @click="$emit('approve', 0)">
        {{ t('parent.approve') }}
      </button>
      <button class="btn btn-primary btn-sm" @click="$emit('approve', 1)">
        {{ t('parent.approve') }} + {{ t('parent.giveBonus') }}
      </button>
      <button class="btn btn-danger btn-sm" @click="$emit('reject')">
        {{ t('parent.reject') }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.submission-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sub-header {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.sub-title {
  font-weight: 600;
  font-size: 14px;
}

.sub-time {
  color: var(--text-muted);
  font-size: 12px;
  margin-left: auto;
}

.sub-note {
  color: var(--text-secondary);
  font-size: 13px;
}

.sub-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.btn-sm {
  padding: 6px 14px;
  font-size: 13px;
  min-height: 32px;
}
</style>
