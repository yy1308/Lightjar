import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '@/services/supabase'
import { useAuthStore } from './auth'
import type { TaskTemplate, TaskSubmission } from '@/types/database'

export const useTaskStore = defineStore('tasks', () => {
  const templates = ref<TaskTemplate[]>([])
  const submissions = ref<TaskSubmission[]>([])
  const loading = ref(false)

  const activeTemplates = computed(() =>
    templates.value.filter((t) => t.is_active),
  )

  const pendingSubmissions = computed(() =>
    submissions.value.filter((s) => s.status === 'pending'),
  )

  async function fetchTemplates() {
    const auth = useAuthStore()
    if (!auth.profile?.family_id) return

    const { data } = await supabase
      .from('task_templates')
      .select('*')
      .eq('family_id', auth.profile.family_id)
      .order('tier', { ascending: true })

    if (data) templates.value = data as TaskTemplate[]
  }

  async function fetchSubmissions(childId?: string) {
    const auth = useAuthStore()
    if (!auth.profile?.family_id) return

    let query = supabase
      .from('task_submissions')
      .select('*')
      .eq('family_id', auth.profile.family_id)
      .order('created_at', { ascending: false })
      .limit(50)

    if (childId) {
      query = query.eq('child_id', childId)
    }

    const { data } = await query

    if (data) submissions.value = data as TaskSubmission[]
  }

  function todaySubmissionCount(templateId: string, childId: string): number {
    const today = new Date().toISOString().slice(0, 10)
    return submissions.value.filter(
      (s) =>
        s.template_id === templateId &&
        s.child_id === childId &&
        s.created_at.slice(0, 10) === today &&
        s.status !== 'rejected',
    ).length
  }

  async function submitTask(templateId: string, evidenceUrl?: string, note?: string) {
    const auth = useAuthStore()
    if (!auth.user || !auth.profile) throw new Error('Not authenticated')

    const { data, error } = await supabase
      .from('task_submissions')
      .insert({
        template_id: templateId,
        child_id: auth.user.id,
        family_id: auth.profile.family_id,
        evidence_url: evidenceUrl ?? null,
        note: note ?? null,
      })
      .select()
      .single()

    if (error) throw error
    submissions.value.unshift(data as TaskSubmission)
    return data
  }

  async function reviewSubmission(
    submissionId: string,
    status: 'approved' | 'rejected',
    bonusStardust = 0,
  ) {
    const auth = useAuthStore()
    if (!auth.user) throw new Error('Not authenticated')

    const { error } = await supabase
      .from('task_submissions')
      .update({
        status,
        reviewed_by: auth.user.id,
        reviewed_at: new Date().toISOString(),
        bonus_stardust: bonusStardust,
      })
      .eq('id', submissionId)

    if (error) throw error

    // If approved, create currency transaction
    if (status === 'approved') {
      const submission = submissions.value.find((s) => s.id === submissionId)
      const template = templates.value.find((t) => t.id === submission?.template_id)
      if (submission && template) {
        await supabase.from('currency_transactions').insert({
          profile_id: submission.child_id,
          family_id: submission.family_id,
          type: 'earn',
          coins_amount: template.coins_reward,
          stardust_amount: template.stardust_reward + bonusStardust,
          description: `Task: ${template.title}`,
          reference_id: submissionId,
        })
      }
    }

    // Refresh submissions
    await fetchSubmissions()
  }

  async function createTemplate(template: Omit<TaskTemplate, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('task_templates')
      .insert(template)
      .select()
      .single()

    if (error) throw error
    templates.value.push(data as TaskTemplate)
    return data
  }

  async function updateTemplate(id: string, updates: Partial<TaskTemplate>) {
    const { error } = await supabase
      .from('task_templates')
      .update(updates)
      .eq('id', id)

    if (error) throw error
    await fetchTemplates()
  }

  async function deleteTemplate(id: string) {
    const { error } = await supabase
      .from('task_templates')
      .delete()
      .eq('id', id)

    if (error) throw error
    templates.value = templates.value.filter((t) => t.id !== id)
  }

  return {
    templates,
    submissions,
    loading,
    activeTemplates,
    pendingSubmissions,
    fetchTemplates,
    fetchSubmissions,
    todaySubmissionCount,
    submitTask,
    reviewSubmission,
    createTemplate,
    updateTemplate,
    deleteTemplate,
  }
})
