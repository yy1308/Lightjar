<script setup lang="ts">
import { onMounted, ref, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { useTaskStore } from '@/stores/tasks'
import { TASK_TIER_CONFIG } from '@/types/database'
import TaskCard from '@/components/TaskCard.vue'

const { t } = useI18n()
const auth = useAuthStore()
const tasks = useTaskStore()

const showForm = ref(false)
const editingId = ref<string | null>(null)

const form = reactive({
  title: '',
  description: '',
  tier: 'B' as 'S' | 'A' | 'B',
  requires_evidence: false,
  evidence_type: null as string | null,
})

onMounted(async () => {
  await tasks.fetchTemplates()
})

function resetForm() {
  form.title = ''
  form.description = ''
  form.tier = 'B'
  form.requires_evidence = false
  form.evidence_type = null
  editingId.value = null
  showForm.value = false
}

function startEdit(task: any) {
  form.title = task.title
  form.description = task.description
  form.tier = task.tier
  form.requires_evidence = task.requires_evidence
  form.evidence_type = task.evidence_type
  editingId.value = task.id
  showForm.value = true
}

async function handleSave() {
  const tierConfig = TASK_TIER_CONFIG[form.tier]

  if (editingId.value) {
    await tasks.updateTemplate(editingId.value, {
      title: form.title,
      description: form.description,
      tier: form.tier,
      coins_reward: tierConfig.coins,
      stardust_reward: tierConfig.stardust,
      daily_limit: tierConfig.dailyLimit,
      requires_evidence: form.requires_evidence,
      evidence_type: form.requires_evidence ? form.evidence_type : null,
    })
  } else {
    await tasks.createTemplate({
      family_id: auth.profile!.family_id,
      title: form.title,
      description: form.description,
      tier: form.tier,
      coins_reward: tierConfig.coins,
      stardust_reward: tierConfig.stardust,
      daily_limit: tierConfig.dailyLimit,
      requires_evidence: form.requires_evidence,
      evidence_type: form.requires_evidence ? form.evidence_type : null,
      is_active: true,
      created_by: auth.user!.id,
    })
  }

  resetForm()
}

async function handleDelete(id: string) {
  if (confirm(t('common.confirm') + '?')) {
    await tasks.deleteTemplate(id)
  }
}
</script>

<template>
  <div class="page fade-in">
    <h2 class="page-header">{{ t('parent.taskManage') }}</h2>

    <button class="btn btn-primary btn-block" @click="showForm = true">
      {{ t('parent.createTask') }}
    </button>

    <div class="task-list">
      <TaskCard
        v-for="task in tasks.templates"
        :key="task.id"
        :task="task"
        :today-count="0"
        @edit="startEdit(task)"
        @delete="handleDelete(task.id)"
      />
    </div>

    <div v-if="tasks.templates.length === 0" class="empty">
      {{ t('tasks.noTasks') }}
    </div>

    <!-- Create/Edit Form -->
    <Teleport to="body">
      <div v-if="showForm" class="modal-overlay" @click.self="resetForm">
        <div class="modal card">
          <h3>{{ editingId ? t('parent.editTask') : t('parent.createTask') }}</h3>

          <input v-model="form.title" class="input" :placeholder="t('parent.taskTitle')" required />
          <textarea v-model="form.description" class="input" rows="2" :placeholder="t('parent.taskDescription')" />

          <div class="tier-select">
            <button
              v-for="tier in (['S', 'A', 'B'] as const)"
              :key="tier"
              class="btn"
              :class="form.tier === tier ? `badge-${tier.toLowerCase()}` : 'btn-secondary'"
              @click="form.tier = tier"
            >
              {{ tier }} — {{ TASK_TIER_CONFIG[tier].coins }}{{ t('home.coins') }}
            </button>
          </div>

          <label class="checkbox-row">
            <input v-model="form.requires_evidence" type="checkbox" />
            <span>{{ t('parent.requireEvidence') }}</span>
          </label>

          <div class="modal-actions">
            <button class="btn btn-secondary" @click="resetForm">{{ t('common.cancel') }}</button>
            <button class="btn btn-primary" @click="handleSave">{{ t('common.save') }}</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.task-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: var(--spacing-md);
}

.empty {
  text-align: center;
  color: var(--text-muted);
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
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modal h3 {
  font-size: 18px;
}

.tier-select {
  display: flex;
  gap: 8px;
}

.tier-select .btn {
  flex: 1;
  font-size: 12px;
  padding: 8px;
}

.checkbox-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  cursor: pointer;
}

.checkbox-row input {
  width: 18px;
  height: 18px;
}

.modal-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
</style>
