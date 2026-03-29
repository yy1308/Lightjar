<script setup lang="ts">
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useTaskStore } from '@/stores/tasks'
import SubmissionCard from '@/components/SubmissionCard.vue'

const { t } = useI18n()
const tasks = useTaskStore()

onMounted(async () => {
  await tasks.fetchTemplates()
  await tasks.fetchSubmissions()
})

function templateFor(templateId: string) {
  return tasks.templates.find((t) => t.id === templateId)
}

async function handleApprove(submissionId: string, bonusStardust: number) {
  try {
    await tasks.reviewSubmission(submissionId, 'approved', bonusStardust)
  } catch (e: any) {
    alert(e.message)
  }
}

async function handleReject(submissionId: string) {
  try {
    await tasks.reviewSubmission(submissionId, 'rejected')
  } catch (e: any) {
    alert(e.message)
  }
}
</script>

<template>
  <div class="page fade-in">
    <h2 class="page-header">{{ t('parent.pendingApprovals') }}</h2>

    <div class="submission-list">
      <SubmissionCard
        v-for="sub in tasks.pendingSubmissions"
        :key="sub.id"
        :submission="sub"
        :template="templateFor(sub.template_id)"
        show-review
        @approve="(bonus: number) => handleApprove(sub.id, bonus)"
        @reject="handleReject(sub.id)"
      />
    </div>

    <div v-if="tasks.pendingSubmissions.length === 0" class="empty">
      {{ t('common.empty') }}
    </div>

    <!-- All recent submissions -->
    <h3 v-if="tasks.submissions.length > tasks.pendingSubmissions.length" class="section-title">
      {{ t('tasks.mySubmissions') }}
    </h3>
    <div class="submission-list">
      <SubmissionCard
        v-for="sub in tasks.submissions.filter(s => s.status !== 'pending')"
        :key="sub.id"
        :submission="sub"
        :template="templateFor(sub.template_id)"
      />
    </div>
  </div>
</template>

<style scoped>
.submission-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin: var(--spacing-lg) 0 var(--spacing-sm);
}

.empty {
  text-align: center;
  color: var(--text-muted);
  padding: var(--spacing-xl);
}
</style>
