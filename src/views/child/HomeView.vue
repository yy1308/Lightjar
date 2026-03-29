<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { useCurrencyStore } from '@/stores/currency'
import { useTaskStore } from '@/stores/tasks'
import CurrencyDisplay from '@/components/CurrencyDisplay.vue'

const { t } = useI18n()
const auth = useAuthStore()
const currency = useCurrencyStore()
const tasks = useTaskStore()

const greeting = computed(() =>
  t('home.greeting', { name: auth.profile?.display_name ?? '' }),
)

const weeklyLimit = computed(() => auth.family?.weekly_time_limit ?? 420)

onMounted(async () => {
  await Promise.all([
    currency.fetchTransactions(),
    currency.fetchSessions(),
    currency.fetchHomeworkStatus(),
    tasks.fetchTemplates(),
    tasks.fetchSubmissions(auth.user?.id),
  ])
})
</script>

<template>
  <div class="page fade-in">
    <div class="home-header">
      <div>
        <h2 class="greeting">{{ greeting }}</h2>
        <span class="level-badge">{{ t('home.level', { level: auth.profile?.level ?? 1 }) }}</span>
      </div>
    </div>

    <!-- Currency Balance -->
    <div class="balance-card card">
      <div class="balance-label">{{ t('home.balance') }}</div>
      <CurrencyDisplay :coins="currency.coins" :stardust="currency.stardust" />
    </div>

    <!-- Weekly Progress -->
    <div class="progress-card card">
      <div class="progress-row">
        <span>{{ t('home.weeklyUsed') }}</span>
        <span>{{ currency.weeklyMinutesUsed }} / {{ weeklyLimit }} {{ t('home.minutes') }}</span>
      </div>
      <div class="progress-bar">
        <div
          class="progress-fill"
          :style="{ width: `${Math.min((currency.weeklyMinutesUsed / weeklyLimit) * 100, 100)}%` }"
        />
      </div>
      <div class="homework-status">
        <span :class="currency.homeworkDone ? 'status-done' : 'status-pending'">
          {{ currency.homeworkDone ? t('home.homeworkDone') : t('home.homeworkNotDone') }}
        </span>
      </div>
    </div>

    <!-- Today's Tasks Preview -->
    <div class="section">
      <h3 class="section-title">{{ t('home.todayTasks') }}</h3>
      <div v-if="tasks.activeTemplates.length === 0" class="empty">
        {{ t('home.noTasksToday') }}
      </div>
      <div v-else class="task-preview-list">
        <div
          v-for="task in tasks.activeTemplates.slice(0, 4)"
          :key="task.id"
          class="task-preview card"
        >
          <span class="badge" :class="`badge-${task.tier.toLowerCase()}`">{{ task.tier }}</span>
          <span class="task-name">{{ task.title }}</span>
          <span class="task-reward currency-coin">+{{ task.coins_reward }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--spacing-lg);
}

.greeting {
  font-size: 22px;
  font-weight: 700;
}

.level-badge {
  display: inline-block;
  margin-top: 4px;
  padding: 2px 10px;
  background: var(--color-primary);
  border-radius: var(--radius-full);
  font-size: 12px;
  font-weight: 600;
}

.balance-card {
  margin-bottom: var(--spacing-md);
  text-align: center;
  padding: var(--spacing-lg);
}

.balance-label {
  color: var(--text-secondary);
  font-size: 13px;
  margin-bottom: 8px;
}

.progress-card {
  margin-bottom: var(--spacing-lg);
}

.progress-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.progress-bar {
  height: 8px;
  background: var(--bg-secondary);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--color-primary), var(--color-secondary));
  border-radius: var(--radius-full);
  transition: width 0.5s ease;
}

.homework-status {
  margin-top: 8px;
  font-size: 13px;
}

.status-done { color: var(--color-success); }
.status-pending { color: var(--color-warning); }

.section {
  margin-bottom: var(--spacing-lg);
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: var(--spacing-sm);
}

.task-preview-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.task-preview {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
}

.task-name {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
}

.task-reward {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-secondary);
}

.empty {
  color: var(--text-muted);
  text-align: center;
  padding: var(--spacing-lg);
}
</style>
