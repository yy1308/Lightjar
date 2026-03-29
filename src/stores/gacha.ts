import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '@/services/supabase'
import { useAuthStore } from './auth'
import { useCurrencyStore } from './currency'
import type { GachaPool, GachaItem, GachaDraw } from '@/types/database'

export const useGachaStore = defineStore('gacha', () => {
  const pools = ref<GachaPool[]>([])
  const items = ref<GachaItem[]>([])
  const draws = ref<GachaDraw[]>([])
  const loading = ref(false)

  const activePools = computed(() =>
    pools.value.filter((p) => {
      if (!p.is_active) return false
      const now = new Date().toISOString().slice(0, 10)
      return now >= p.season_start && now <= p.season_end
    }),
  )

  function poolItems(poolId: string) {
    return items.value.filter((i) => i.pool_id === poolId)
  }

  function poolRemainingCount(poolId: string) {
    return poolItems(poolId).reduce((sum, i) => sum + i.remaining_quantity, 0)
  }

  function poolTotalCount(poolId: string) {
    return poolItems(poolId).reduce((sum, i) => sum + i.total_quantity, 0)
  }

  async function fetchPools() {
    const auth = useAuthStore()
    if (!auth.profile?.family_id) return

    const { data } = await supabase
      .from('gacha_pools')
      .select('*')
      .eq('family_id', auth.profile.family_id)
      .order('season_start', { ascending: false })

    if (data) pools.value = data as GachaPool[]
  }

  async function fetchItems(poolId: string) {
    const { data } = await supabase
      .from('gacha_items')
      .select('*')
      .eq('pool_id', poolId)

    if (data) {
      // Merge items, replacing existing ones for this pool
      const otherItems = items.value.filter((i) => i.pool_id !== poolId)
      items.value = [...otherItems, ...(data as GachaItem[])]
    }
  }

  async function fetchDraws() {
    const auth = useAuthStore()
    if (!auth.user) return

    const { data } = await supabase
      .from('gacha_draws')
      .select('*')
      .eq('child_id', auth.user.id)
      .order('created_at', { ascending: false })
      .limit(50)

    if (data) draws.value = data as GachaDraw[]
  }

  async function draw(poolId: string): Promise<GachaItem | null> {
    const auth = useAuthStore()
    const currency = useCurrencyStore()
    if (!auth.user || !auth.profile) return null

    const pool = pools.value.find((p) => p.id === poolId)
    if (!pool) throw new Error('Pool not found')

    if (currency.stardust < pool.cost_stardust) {
      throw new Error('Not enough stardust')
    }

    const available = poolItems(poolId).filter((i) => i.remaining_quantity > 0)
    if (available.length === 0) throw new Error('Pool is empty')

    // Weighted random based on rarity
    const weights: Record<string, number> = {
      common: 60,
      rare: 25,
      epic: 12,
      legendary: 3,
    }

    const weighted = available.flatMap((item) => {
      const w = weights[item.rarity] ?? 10
      return Array(w * item.remaining_quantity).fill(item)
    })

    const selected = weighted[Math.floor(Math.random() * weighted.length)]
    if (!selected) throw new Error('Draw failed')

    // Decrement item quantity
    const { error: itemError } = await supabase
      .from('gacha_items')
      .update({ remaining_quantity: selected.remaining_quantity - 1 })
      .eq('id', selected.id)

    if (itemError) throw itemError

    // Record draw
    const { error: drawError } = await supabase
      .from('gacha_draws')
      .insert({
        pool_id: poolId,
        child_id: auth.user.id,
        item_id: selected.id,
      })

    if (drawError) throw drawError

    // Deduct stardust
    await supabase.from('currency_transactions').insert({
      profile_id: auth.user.id,
      family_id: auth.profile.family_id,
      type: 'spend',
      coins_amount: 0,
      stardust_amount: -pool.cost_stardust,
      description: `Gacha draw: ${pool.name}`,
    })

    // Update local state
    selected.remaining_quantity--
    await currency.fetchTransactions()

    return selected
  }

  async function createPool(pool: Omit<GachaPool, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('gacha_pools')
      .insert(pool)
      .select()
      .single()

    if (error) throw error
    pools.value.push(data as GachaPool)
    return data
  }

  async function addItem(item: Omit<GachaItem, 'id'>) {
    const { data, error } = await supabase
      .from('gacha_items')
      .insert(item)
      .select()
      .single()

    if (error) throw error
    items.value.push(data as GachaItem)
    return data
  }

  return {
    pools,
    items,
    draws,
    loading,
    activePools,
    poolItems,
    poolRemainingCount,
    poolTotalCount,
    fetchPools,
    fetchItems,
    fetchDraws,
    draw,
    createPool,
    addItem,
  }
})
