<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { useTaskStore } from '@/stores/tasks'
import { supabase } from '@/services/supabase'
import type { Profile } from '@/types/database'
import CurrencyDisplay from '@/components/CurrencyDisplay.vue'

const { t } = useI18n()
const auth = useAuthStore()
const tasks = useTaskStore()

const children = ref<Profile[]>([])
const childBalances = ref<Record<string, { coins: number; stardust: number }>>({})

onMounted(async () => {
  await tasks.fetchTemplates()
  await tasks.fetchSubmissions()

  // Fetch child profiles
  if (auth.profile?.family_id) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('family_id', auth.profile.family_id)
      .eq('role', 'child')

    if (data) {
      children.value = data as Profile[]

      // Fetch balances for each child
      for (const child of children.value) {
        const weekStart = getWeekStart()
        const { data: txns } = await supabase
          .from('currency_transactions')
          .select('coins_amount, stardust_amount')
          .eq('profile_id', child.id)
          .gte('created_at', weekStart.toISOString())

        if (txns) {
          childBalances.value[child.id] = {
            coins: txns.reduce((s: number, t: any) => s + t.coins_amount, 0),
            stardust: txns.reduce((s: number, t: any) => s + t.stardust_amount, 0),
          }
        }
      }
    }
  }
})

function getWeekStart(): Date {
  const now = new Date()
  const day = now.getDay() || 7
  const diff = now.getDate() - day + 1
  const monday = new Date(now)
  monday.setDate(diff)
  monday.setHours(0, 0, 0, 0)
  return monday
}
</script>

<template>
  <div class="page fade-in">
    <h2 class="page-header">{{ t('parent.dashboard') }}</h2>

    <!-- Pending approvals summary -->
    <div class="summary card">
      <div class="summary-item">
        <span class="summary-value">{{ tasks.pendingSubmissions.length }}</span>
        <span class="summary-label">{{ t('parent.pendingApprovals') }}</span>
      </div>
      <div class="summary-item">
        <span class="summary-value">{{ tasks.activeTemplates.length }}</span>
        <span class="summary-label">{{ t('tasks.available') }}</span>
      </div>
    </div>

    <!-- Children status -->
    <h3 class="section-title">{{ t('parent.childStatus') }}</h3>
    <div v-for="child in children" :key="child.id" class="child-card card">
      <div class="child-header">
        <div class="child-avatar">{{ child.display_name.charAt(0) }}</div>
        <div class="child-info">
          <span class="child-name">{{ child.display_name }}</span>
          <span class="child-level">Lv.{{ child.level }}</span>
        </div>
      </div>
      <CurrencyDisplay
        :coins="childBalances[child.id]?.coins ?? 0"
        :stardust="childBalances[child.id]?.stardust ?? 0"
        compact
      />
    </div>

    <div v-if="children.length === 0" class="empty card">
      {{ t('common.empty') }}
    </div>

    <!-- Family invite code -->
    <div v-if="auth.family" class="invite-card card">
      <span class="invite-label">{{ t('auth.familyCode') }}</span>
      <span class="invite-code">{{ (auth.family as any).invite_code ?? '---' }}</span>
    </div>
  </div>
</template>

<style scoped>
.summary {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1px;
  margin-bottom: var(--spacing-lg);
  overflow: hidden;
}

.summary-item {
  text-align: center;
  padding: var(--spacing-md);
}

.summary-value {
  display: block;
  font-size: 28px;
  font-weight: 700;
  color: var(--color-primary-light);
}

.summary-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: var(--spacing-sm);
}

.child-card {
  margin-bottom: 10px;
}

.child-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.child-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  flex-shrink: 0;
}

.child-name {
  font-weight: 600;
}

.child-level {
  display: block;
  font-size: 12px;
  color: var(--text-secondary);
}

.empty {
  text-align: center;
  color: var(--text-muted);
  padding: var(--spacing-xl);
}

.invite-card {
  margin-top: var(--spacing-lg);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.invite-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.invite-code {
  font-family: monospace;
  font-size: 18px;
  font-weight: 700;
  color: var(--color-primary-light);
  letter-spacing: 2px;
}
</style>
