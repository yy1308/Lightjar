import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '@/services/supabase'
import { useAuthStore } from './auth'
import type { SignIn } from '@/types/database'
import { STREAK_BONUSES } from '@/types/database'

export const useSignInStore = defineStore('signin', () => {
  const signIns = ref<SignIn[]>([])
  const loading = ref(false)

  const todaySigned = computed(() => {
    const today = new Date().toISOString().slice(0, 10)
    return signIns.value.some((s) => s.date === today)
  })

  const currentStreak = computed(() => {
    if (signIns.value.length === 0) return 0

    // Sort by date descending
    const sorted = [...signIns.value].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    )

    let streak = 0
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    for (let i = 0; i < sorted.length; i++) {
      const signDate = new Date(sorted[i].date)
      signDate.setHours(0, 0, 0, 0)

      const expectedDate = new Date(today)
      expectedDate.setDate(expectedDate.getDate() - i)

      if (signDate.getTime() === expectedDate.getTime()) {
        streak++
      } else if (i === 0) {
        // Today not signed yet, check from yesterday
        expectedDate.setDate(expectedDate.getDate() - 1)
        if (signDate.getTime() === expectedDate.getTime()) {
          streak++
        } else {
          break
        }
      } else {
        break
      }
    }

    return streak
  })

  const totalDays = computed(() => signIns.value.length)

  const signedDatesThisMonth = computed(() => {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth()
    return signIns.value
      .filter((s) => {
        const d = new Date(s.date)
        return d.getFullYear() === year && d.getMonth() === month
      })
      .map((s) => s.date)
  })

  async function fetchSignIns() {
    const auth = useAuthStore()
    if (!auth.user) return

    const { data } = await supabase
      .from('sign_ins')
      .select('*')
      .eq('child_id', auth.user.id)
      .order('date', { ascending: false })
      .limit(90) // last 3 months

    if (data) signIns.value = data as SignIn[]
  }

  async function doSignIn(): Promise<{ coins: number; stardust: number } | null> {
    const auth = useAuthStore()
    if (!auth.user || !auth.profile) return null
    if (todaySigned.value) return null

    const newStreak = currentStreak.value + 1
    const bonus = STREAK_BONUSES[newStreak] ?? { coins: 0, stardust: 0 }
    const baseCoins = 2 // daily sign-in base reward

    const { data, error } = await supabase
      .from('sign_ins')
      .insert({
        child_id: auth.user.id,
        family_id: auth.profile.family_id,
        streak_days: newStreak,
        bonus_coins: baseCoins + bonus.coins,
        bonus_stardust: bonus.stardust,
      })
      .select()
      .single()

    if (error) throw error

    signIns.value.unshift(data as SignIn)

    // Record currency transaction
    await supabase.from('currency_transactions').insert({
      profile_id: auth.user.id,
      family_id: auth.profile.family_id,
      type: 'bonus',
      coins_amount: baseCoins + bonus.coins,
      stardust_amount: bonus.stardust,
      description: `Sign-in day ${newStreak}`,
      reference_id: data.id,
    })

    return { coins: baseCoins + bonus.coins, stardust: bonus.stardust }
  }

  return {
    signIns,
    loading,
    todaySigned,
    currentStreak,
    totalDays,
    signedDatesThisMonth,
    fetchSignIns,
    doSignIn,
  }
})
