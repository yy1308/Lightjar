<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSignInStore } from '@/stores/signin'

const { t } = useI18n()
const signin = useSignInStore()
const reward = ref<{ coins: number; stardust: number } | null>(null)

onMounted(async () => {
  await signin.fetchSignIns()
})

// Calendar generation
const now = new Date()
const year = now.getFullYear()
const month = now.getMonth()
const daysInMonth = new Date(year, month + 1, 0).getDate()
const firstDay = (new Date(year, month, 1).getDay() + 6) % 7 // Monday = 0

const calendarDays = computed(() => {
  const days: Array<{ day: number; signed: boolean; isToday: boolean }> = []
  for (let i = 1; i <= daysInMonth; i++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`
    days.push({
      day: i,
      signed: signin.signedDatesThisMonth.includes(dateStr),
      isToday: i === now.getDate(),
    })
  }
  return days
})

async function handleSignIn() {
  try {
    const result = await signin.doSignIn()
    if (result) reward.value = result
  } catch (e: any) {
    alert(e.message)
  }
}
</script>

<template>
  <div class="page fade-in">
    <h2 class="page-header">{{ t('signin.title') }}</h2>

    <!-- Stats -->
    <div class="stats">
      <div class="stat card">
        <div class="stat-value">{{ signin.currentStreak }}</div>
        <div class="stat-label">{{ t('signin.currentStreak') }}</div>
      </div>
      <div class="stat card">
        <div class="stat-value">{{ signin.totalDays }}</div>
        <div class="stat-label">{{ t('signin.totalDays') }}</div>
      </div>
    </div>

    <!-- Calendar -->
    <div class="calendar card">
      <div class="cal-header">
        <span v-for="d in ['一', '二', '三', '四', '五', '六', '日']" :key="d" class="cal-weekday">
          {{ d }}
        </span>
      </div>
      <div class="cal-grid">
        <span v-for="_ in firstDay" :key="'e' + _" class="cal-empty" />
        <span
          v-for="day in calendarDays"
          :key="day.day"
          class="cal-day"
          :class="{ signed: day.signed, today: day.isToday }"
        >
          {{ day.day }}
        </span>
      </div>
    </div>

    <!-- Sign-in Button -->
    <button
      class="btn btn-primary btn-block sign-btn"
      :disabled="signin.todaySigned"
      @click="handleSignIn"
    >
      {{ signin.todaySigned ? t('signin.alreadySigned') : t('signin.todaySignin') }}
    </button>

    <!-- Reward notification -->
    <Teleport to="body">
      <div v-if="reward" class="modal-overlay" @click="reward = null">
        <div class="reward-popup card">
          <h3>{{ t('signin.reward') }}</h3>
          <div class="reward-amounts">
            <span class="currency currency-coin">+{{ reward.coins }} {{ t('home.coins') }}</span>
            <span v-if="reward.stardust > 0" class="currency currency-stardust">
              +{{ reward.stardust }} {{ t('home.stardust') }}
            </span>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: var(--spacing-md);
}

.stat {
  text-align: center;
  padding: var(--spacing-md);
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: var(--color-primary-light);
}

.stat-label {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 4px;
}

.calendar {
  margin-bottom: var(--spacing-lg);
}

.cal-header {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  margin-bottom: 8px;
}

.cal-weekday {
  font-size: 12px;
  color: var(--text-muted);
  padding: 4px;
}

.cal-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}

.cal-day, .cal-empty {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  font-size: 13px;
}

.cal-day {
  color: var(--text-secondary);
}

.cal-day.signed {
  background: var(--color-primary);
  color: white;
  font-weight: 600;
}

.cal-day.today {
  border: 2px solid var(--color-primary-light);
}

.sign-btn {
  font-size: 18px;
  padding: 14px;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.reward-popup {
  text-align: center;
  padding: var(--spacing-xl);
  animation: fadeIn 0.3s ease;
}

.reward-popup h3 {
  font-size: 20px;
  margin-bottom: var(--spacing-md);
}

.reward-amounts {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 22px;
}
</style>
