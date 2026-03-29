import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '@/services/supabase'
import { useAuthStore } from './auth'
import type { CurrencyTransaction, ScreenTimeSession } from '@/types/database'

export const useCurrencyStore = defineStore('currency', () => {
  const transactions = ref<CurrencyTransaction[]>([])
  const sessions = ref<ScreenTimeSession[]>([])
  const homeworkDone = ref(false)
  const loading = ref(false)

  const coins = computed(() =>
    transactions.value.reduce((sum, t) => sum + t.coins_amount, 0),
  )

  const stardust = computed(() =>
    transactions.value.reduce((sum, t) => sum + t.stardust_amount, 0),
  )

  const weeklyMinutesUsed = computed(() => {
    const weekStart = getWeekStart()
    return sessions.value
      .filter((s) => new Date(s.started_at) >= weekStart)
      .reduce((sum, s) => sum + s.minutes_used, 0)
  })

  function getWeekStart(): Date {
    const now = new Date()
    const day = now.getDay() || 7 // Monday = 1
    const diff = now.getDate() - day + 1
    const monday = new Date(now)
    monday.setDate(diff)
    monday.setHours(0, 0, 0, 0)
    return monday
  }

  function isWeekday(): boolean {
    const day = new Date().getDay()
    return day >= 1 && day <= 5
  }

  function getCurrentMultiplier(): number {
    const auth = useAuthStore()
    if (!auth.family) return 1
    return isWeekday()
      ? auth.family.weekday_multiplier
      : auth.family.weekend_multiplier
  }

  function canSpend(): boolean {
    const auth = useAuthStore()
    if (!auth.family) return false
    if (!homeworkDone.value) {
      const now = new Date()
      if (now.getHours() < auth.family.homework_deadline_hour) return false
    }
    if (weeklyMinutesUsed.value >= auth.family.weekly_time_limit) return false
    return coins.value > 0
  }

  async function fetchTransactions() {
    const auth = useAuthStore()
    if (!auth.user) return

    // Fetch current week's transactions
    const weekStart = getWeekStart()
    const { data } = await supabase
      .from('currency_transactions')
      .select('*')
      .eq('profile_id', auth.user.id)
      .gte('created_at', weekStart.toISOString())
      .order('created_at', { ascending: false })

    if (data) transactions.value = data as CurrencyTransaction[]
  }

  async function fetchSessions() {
    const auth = useAuthStore()
    if (!auth.user) return

    const weekStart = getWeekStart()
    const { data } = await supabase
      .from('screen_time_sessions')
      .select('*')
      .eq('child_id', auth.user.id)
      .gte('started_at', weekStart.toISOString())
      .order('started_at', { ascending: false })

    if (data) sessions.value = data as ScreenTimeSession[]
  }

  async function fetchHomeworkStatus() {
    const auth = useAuthStore()
    if (!auth.user) return

    const today = new Date().toISOString().slice(0, 10)
    const { data } = await supabase
      .from('homework_status')
      .select('completed')
      .eq('child_id', auth.user.id)
      .eq('date', today)
      .single()

    homeworkDone.value = data?.completed ?? false
  }

  async function startScreenTime(): Promise<ScreenTimeSession | null> {
    const auth = useAuthStore()
    if (!auth.user || !auth.profile) return null
    if (!canSpend()) return null

    const { data, error } = await supabase
      .from('screen_time_sessions')
      .insert({
        child_id: auth.user.id,
        family_id: auth.profile.family_id,
        multiplier: getCurrentMultiplier(),
      })
      .select()
      .single()

    if (error) throw error
    const session = data as ScreenTimeSession
    sessions.value.unshift(session)
    return session
  }

  async function stopScreenTime(sessionId: string, minutesUsed: number) {
    const multiplier = getCurrentMultiplier()
    const coinsToSpend = Math.ceil(minutesUsed * multiplier)
    const auth = useAuthStore()

    const { error } = await supabase
      .from('screen_time_sessions')
      .update({
        ended_at: new Date().toISOString(),
        minutes_used: minutesUsed,
        coins_spent: coinsToSpend,
      })
      .eq('id', sessionId)

    if (error) throw error

    // Record the spending transaction
    if (auth.user && auth.profile) {
      await supabase.from('currency_transactions').insert({
        profile_id: auth.user.id,
        family_id: auth.profile.family_id,
        type: 'spend',
        coins_amount: -coinsToSpend,
        stardust_amount: 0,
        description: `Screen time: ${minutesUsed} min`,
        reference_id: sessionId,
      })
    }

    await fetchTransactions()
    await fetchSessions()
  }

  return {
    transactions,
    sessions,
    homeworkDone,
    loading,
    coins,
    stardust,
    weeklyMinutesUsed,
    canSpend,
    getCurrentMultiplier,
    fetchTransactions,
    fetchSessions,
    fetchHomeworkStatus,
    startScreenTime,
    stopScreenTime,
  }
})
