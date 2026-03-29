<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { supabase } from '@/services/supabase'

const { t } = useI18n()
const router = useRouter()
const auth = useAuthStore()
const saved = ref(false)

const form = reactive({
  weekly_time_limit: 420,
  weekday_multiplier: 2.0,
  weekend_multiplier: 1.0,
  homework_deadline_hour: 19,
})

onMounted(() => {
  if (auth.family) {
    form.weekly_time_limit = auth.family.weekly_time_limit
    form.weekday_multiplier = auth.family.weekday_multiplier
    form.weekend_multiplier = auth.family.weekend_multiplier
    form.homework_deadline_hour = auth.family.homework_deadline_hour
  }
})

async function handleSave() {
  if (!auth.family) return

  const { error } = await supabase
    .from('families')
    .update({
      weekly_time_limit: form.weekly_time_limit,
      weekday_multiplier: form.weekday_multiplier,
      weekend_multiplier: form.weekend_multiplier,
      homework_deadline_hour: form.homework_deadline_hour,
    })
    .eq('id', auth.family.id)

  if (error) {
    alert(error.message)
    return
  }

  await auth.fetchProfile()
  saved.value = true
  setTimeout(() => (saved.value = false), 2000)
}

async function handleLogout() {
  await auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <div class="page fade-in">
    <h2 class="page-header">{{ t('parent.settings') }}</h2>

    <div class="settings-form card">
      <div class="field">
        <label>{{ t('parent.weeklyLimit') }}</label>
        <input v-model.number="form.weekly_time_limit" class="input" type="number" min="60" max="1440" step="30" />
      </div>

      <div class="field">
        <label>{{ t('parent.weekdayMultiplier') }}</label>
        <input v-model.number="form.weekday_multiplier" class="input" type="number" min="1" max="5" step="0.5" />
      </div>

      <div class="field">
        <label>{{ t('parent.weekendMultiplier') }}</label>
        <input v-model.number="form.weekend_multiplier" class="input" type="number" min="0.5" max="5" step="0.5" />
      </div>

      <div class="field">
        <label>{{ t('parent.homeworkDeadline') }}</label>
        <input v-model.number="form.homework_deadline_hour" class="input" type="number" min="15" max="22" />
      </div>

      <button class="btn btn-primary btn-block" @click="handleSave">
        {{ t('common.save') }}
      </button>

      <p v-if="saved" class="success-msg">{{ t('common.success') }}</p>
    </div>

    <button class="btn btn-danger btn-block logout-btn" @click="handleLogout">
      {{ t('auth.logout') }}
    </button>
  </div>
</template>

<style scoped>
.settings-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field label {
  font-size: 14px;
  color: var(--text-secondary);
}

.success-msg {
  color: var(--color-success);
  text-align: center;
  font-size: 14px;
}

.logout-btn {
  margin-top: var(--spacing-xl);
}
</style>
