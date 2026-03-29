export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'created_at'>
        Update: Partial<Omit<Profile, 'id'>>
      }
      families: {
        Row: Family
        Insert: Omit<Family, 'id' | 'created_at'>
        Update: Partial<Omit<Family, 'id'>>
      }
      task_templates: {
        Row: TaskTemplate
        Insert: Omit<TaskTemplate, 'id' | 'created_at'>
        Update: Partial<Omit<TaskTemplate, 'id'>>
      }
      task_submissions: {
        Row: TaskSubmission
        Insert: Omit<TaskSubmission, 'id' | 'created_at'>
        Update: Partial<Omit<TaskSubmission, 'id'>>
      }
      currency_transactions: {
        Row: CurrencyTransaction
        Insert: Omit<CurrencyTransaction, 'id' | 'created_at'>
        Update: never
      }
      screen_time_sessions: {
        Row: ScreenTimeSession
        Insert: Omit<ScreenTimeSession, 'id' | 'created_at'>
        Update: Partial<Omit<ScreenTimeSession, 'id'>>
      }
      sign_ins: {
        Row: SignIn
        Insert: Omit<SignIn, 'id' | 'created_at'>
        Update: never
      }
      gacha_pools: {
        Row: GachaPool
        Insert: Omit<GachaPool, 'id' | 'created_at'>
        Update: Partial<Omit<GachaPool, 'id'>>
      }
      gacha_items: {
        Row: GachaItem
        Insert: Omit<GachaItem, 'id'>
        Update: Partial<Omit<GachaItem, 'id'>>
      }
      gacha_draws: {
        Row: GachaDraw
        Insert: Omit<GachaDraw, 'id' | 'created_at'>
        Update: never
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      user_role: 'parent' | 'child' | 'grandparent'
      task_tier: 'S' | 'A' | 'B'
      submission_status: 'pending' | 'approved' | 'rejected'
      transaction_type: 'earn' | 'spend' | 'bonus' | 'expire'
    }
  }
}

export interface Family {
  id: string
  name: string
  weekly_time_limit: number // minutes, default 420
  weekday_multiplier: number // default 2.0
  weekend_multiplier: number // default 1.0
  homework_deadline_hour: number // default 19
  created_at: string
}

export interface Profile {
  id: string
  family_id: string
  display_name: string
  role: 'parent' | 'child' | 'grandparent'
  avatar_url: string | null
  level: number
  exp: number
  trust_level: number // 0-4
  created_at: string
}

export interface TaskTemplate {
  id: string
  family_id: string
  title: string
  description: string
  tier: 'S' | 'A' | 'B'
  coins_reward: number
  stardust_reward: number
  daily_limit: number
  requires_evidence: boolean
  evidence_type: string | null // 'photo' | 'audio' | 'screenshot'
  is_active: boolean
  created_by: string
  created_at: string
}

export interface TaskSubmission {
  id: string
  template_id: string
  child_id: string
  family_id: string
  status: 'pending' | 'approved' | 'rejected'
  evidence_url: string | null
  note: string | null
  reviewed_by: string | null
  reviewed_at: string | null
  bonus_stardust: number // extra stardust from parent "thumbs up"
  created_at: string
}

export interface CurrencyTransaction {
  id: string
  profile_id: string
  family_id: string
  type: 'earn' | 'spend' | 'bonus' | 'expire'
  coins_amount: number
  stardust_amount: number
  description: string
  reference_id: string | null // task_submission or screen_time_session id
  created_at: string
}

export interface ScreenTimeSession {
  id: string
  child_id: string
  family_id: string
  started_at: string
  ended_at: string | null
  minutes_used: number
  coins_spent: number
  multiplier: number
  created_at: string
}

export interface SignIn {
  id: string
  child_id: string
  family_id: string
  date: string // YYYY-MM-DD
  streak_days: number
  bonus_coins: number
  bonus_stardust: number
  created_at: string
}

export interface GachaPool {
  id: string
  family_id: string
  name: string
  description: string
  cost_stardust: number
  is_active: boolean
  season_start: string
  season_end: string
  created_at: string
}

export interface GachaItem {
  id: string
  pool_id: string
  name: string
  description: string
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  total_quantity: number
  remaining_quantity: number
  icon: string
}

export interface GachaDraw {
  id: string
  pool_id: string
  child_id: string
  item_id: string
  created_at: string
}

// Tier config constants
export const TASK_TIER_CONFIG = {
  S: { coins: 25, stardust: 3, dailyLimit: 2 },
  A: { coins: 12, stardust: 0, dailyLimit: 3 },
  B: { coins: 5, stardust: 0, dailyLimit: 3 },
} as const

export const STREAK_BONUSES: Record<number, { coins: number; stardust: number }> = {
  3: { coins: 5, stardust: 0 },
  7: { coins: 10, stardust: 1 },
  14: { coins: 15, stardust: 2 },
  21: { coins: 20, stardust: 3 },
  30: { coins: 30, stardust: 5 },
}

export const EXP_PER_LEVEL = 100
export const MAX_GROWTH_LEVEL = 20
