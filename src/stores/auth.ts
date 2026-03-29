import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '@/services/supabase'
import type { Profile, Family } from '@/types/database'
import type { User } from '@supabase/supabase-js'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const profile = ref<Profile | null>(null)
  const family = ref<Family | null>(null)
  const initialized = ref(false)
  const loading = ref(false)

  async function initialize() {
    if (initialized.value) return

    const { data } = await supabase.auth.getSession()
    if (data.session?.user) {
      user.value = data.session.user
      await fetchProfile()
    }

    supabase.auth.onAuthStateChange(async (_event, session) => {
      user.value = session?.user ?? null
      if (session?.user) {
        await fetchProfile()
      } else {
        profile.value = null
        family.value = null
      }
    })

    initialized.value = true
  }

  async function fetchProfile() {
    if (!user.value) return

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.value.id)
      .single()

    if (data) {
      profile.value = data as Profile
      await fetchFamily()
    }
  }

  async function fetchFamily() {
    if (!profile.value?.family_id) return

    const { data } = await supabase
      .from('families')
      .select('*')
      .eq('id', profile.value.family_id)
      .single()

    if (data) {
      family.value = data as Family
    }
  }

  async function login(email: string, password: string) {
    loading.value = true
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
    } finally {
      loading.value = false
    }
  }

  async function register(email: string, password: string) {
    loading.value = true
    try {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) throw error
    } finally {
      loading.value = false
    }
  }

  async function createFamily(name: string, displayName: string) {
    if (!user.value) throw new Error('Not authenticated')

    const { data: familyData, error: familyError } = await supabase
      .from('families')
      .insert({ name })
      .select()
      .single()

    if (familyError) throw familyError

    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: user.value.id,
        family_id: familyData.id,
        display_name: displayName,
        role: 'parent',
      })

    if (profileError) throw profileError

    await fetchProfile()
  }

  async function joinFamily(inviteCode: string, displayName: string, role: 'child' | 'grandparent') {
    if (!user.value) throw new Error('Not authenticated')

    const { data: familyData, error: familyError } = await supabase
      .from('families')
      .select('id')
      .eq('invite_code', inviteCode)
      .single()

    if (familyError) throw new Error('Invalid invite code')

    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: user.value.id,
        family_id: familyData.id,
        display_name: displayName,
        role,
      })

    if (profileError) throw profileError

    await fetchProfile()
  }

  async function logout() {
    await supabase.auth.signOut()
    user.value = null
    profile.value = null
    family.value = null
  }

  return {
    user,
    profile,
    family,
    initialized,
    loading,
    initialize,
    login,
    register,
    createFamily,
    joinFamily,
    logout,
    fetchProfile,
  }
})
