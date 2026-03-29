<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { EXP_PER_LEVEL } from '@/types/database'

const { t } = useI18n()
const router = useRouter()
const auth = useAuthStore()

const expProgress = computed(() => {
  if (!auth.profile) return 0
  return (auth.profile.exp % EXP_PER_LEVEL) / EXP_PER_LEVEL * 100
})

const expToNext = computed(() => {
  if (!auth.profile) return 0
  return EXP_PER_LEVEL - (auth.profile.exp % EXP_PER_LEVEL)
})

const trustLabels = ['Lv.0 全监护', 'Lv.1 半监护', 'Lv.2 日额度自主', 'Lv.3 自主管理', 'Lv.4 完全自主']

async function handleLogout() {
  await auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <div class="page fade-in">
    <h2 class="page-header">{{ t('profile.title') }}</h2>

    <div class="profile-header card">
      <div class="avatar">
        {{ auth.profile?.display_name?.charAt(0) ?? '?' }}
      </div>
      <div class="profile-info">
        <h3>{{ auth.profile?.display_name }}</h3>
        <span class="level">{{ t('profile.level') }} {{ auth.profile?.level ?? 1 }}</span>
      </div>
    </div>

    <!-- EXP Bar -->
    <div class="exp-card card">
      <div class="exp-header">
        <span>{{ t('profile.exp') }}</span>
        <span>{{ t('profile.nextLevel') }}: {{ expToNext }} EXP</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: `${expProgress}%` }" />
      </div>
    </div>

    <!-- Trust Level -->
    <div class="info-card card">
      <div class="info-row">
        <span class="info-label">{{ t('profile.trustLevel') }}</span>
        <span class="info-value">{{ trustLabels[auth.profile?.trust_level ?? 0] }}</span>
      </div>
      <div class="info-row">
        <span class="info-label">{{ t('profile.joinDate') }}</span>
        <span class="info-value">
          {{ auth.profile?.created_at ? new Date(auth.profile.created_at).toLocaleDateString('zh-CN') : '-' }}
        </span>
      </div>
    </div>

    <button class="btn btn-danger btn-block logout-btn" @click="handleLogout">
      {{ t('auth.logout') }}
    </button>
  </div>
</template>

<style scoped>
.profile-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: var(--spacing-md);
}

.avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 700;
  flex-shrink: 0;
}

.profile-info h3 {
  font-size: 18px;
}

.level {
  color: var(--color-primary-light);
  font-size: 13px;
  font-weight: 600;
}

.exp-card {
  margin-bottom: var(--spacing-md);
}

.exp-header {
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
  background: linear-gradient(90deg, var(--color-primary), var(--color-primary-light));
  border-radius: var(--radius-full);
  transition: width 0.5s ease;
}

.info-card {
  margin-bottom: var(--spacing-lg);
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
}

.info-row + .info-row {
  border-top: 1px solid var(--bg-secondary);
}

.info-label {
  color: var(--text-secondary);
  font-size: 14px;
}

.info-value {
  font-size: 14px;
  font-weight: 500;
}

.logout-btn {
  margin-top: var(--spacing-md);
}
</style>
