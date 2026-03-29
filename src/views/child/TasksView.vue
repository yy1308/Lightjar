<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { useTaskStore } from '@/stores/tasks'
import TaskCard from '@/components/TaskCard.vue'
import SubmissionCard from '@/components/SubmissionCard.vue'

const { t } = useI18n()
const auth = useAuthStore()
const tasks = useTaskStore()

const tab = ref<'available' | 'submissions'>('available')
const submitting = ref<string | null>(null)
const note = ref('')

onMounted(async () => {
  await tasks.fetchTemplates()
  await tasks.fetchSubmissions(auth.user?.id)
})

function todayCount(templateId: string) {
  return tasks.todaySubmissionCount(templateId, auth.user!.id)
}

async function handleSubmit(templateId: string) {
  submitting.value = templateId
}

async function confirmSubmit() {
  if (!submitting.value) return
  try {
    await tasks.submitTask(submitting.value, undefined, note.value || undefined)
    submitting.value = null
    note.value = ''
    await tasks.fetchSubmissions(auth.user?.id)
  } catch (e: any) {
    alert(e.message)
  }
}

function templateFor(templateId: string) {
  return tasks.templates.find((t) => t.id === templateId)
}
</script>

<template>
  <div class="page fade-in">
    <h2 class="page-header">{{ t('tasks.title') }}</h2>

    <div class="tab-switch">
      <button
        class="btn"
        :class="tab === 'available' ? 'btn-primary' : 'btn-secondary'"
        @click="tab = 'available'"
      >
        {{ t('tasks.available') }}
      </button>
      <button
        class="btn"
        :class="tab === 'submissions' ? 'btn-primary' : 'btn-secondary'"
        @click="tab = 'submissions'"
      >
        {{ t('tasks.mySubmissions') }}
      </button>
    </div>

    <div v-if="tab === 'available'" class="task-list">
      <TaskCard
        v-for="task in tasks.activeTemplates"
        :key="task.id"
        :task="task"
        :today-count="todayCount(task.id)"
        show-actions
        @submit="handleSubmit(task.id)"
      />
      <div v-if="tasks.activeTemplates.length === 0" class="empty">
        {{ t('tasks.noTasks') }}
      </div>
    </div>

    <div v-else class="submission-list">
      <SubmissionCard
        v-for="sub in tasks.submissions"
        :key="sub.id"
        :submission="sub"
        :template="templateFor(sub.template_id)"
      />
      <div v-if="tasks.submissions.length === 0" class="empty">
        {{ t('common.empty') }}
      </div>
    </div>

    <!-- Submit dialog -->
    <Teleport to="body">
      <div v-if="submitting" class="modal-overlay" @click.self="submitting = null">
        <div class="modal card">
          <h3>{{ t('tasks.submit') }}</h3>
          <textarea
            v-model="note"
            class="input"
            rows="3"
            :placeholder="t('tasks.addNote')"
          />
          <div class="modal-actions">
            <button class="btn btn-secondary" @click="submitting = null">
              {{ t('common.cancel') }}
            </button>
            <button class="btn btn-primary" @click="confirmSubmit">
              {{ t('tasks.submitTask') }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.tab-switch {
  display: flex;
  gap: 8px;
  margin-bottom: var(--spacing-md);
}

.tab-switch .btn {
  flex: 1;
}

.task-list, .submission-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.empty {
  color: var(--text-muted);
  text-align: center;
  padding: var(--spacing-xl);
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: var(--spacing-md);
}

.modal {
  width: 100%;
  max-width: 360px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modal h3 {
  font-size: 18px;
}

.modal-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
</style>
