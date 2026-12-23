import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { api } from '@/api/client'
import type {
  ApplicationPayload,
  ApplicationStatus,
  Company,
  CompanyPayload,
  Filters,
  Interview,
  InterviewPayload,
  JobApplication,
} from '@/types'
import { STATUSES } from '@/types'

export const useTrackerStore = defineStore('tracker', () => {
  const applications = ref<JobApplication[]>([])
  const companies = ref<Company[]>([])
  const interviews = ref<Interview[]>([])
  const loading = ref(false)
  const error = ref('')
  const filters = ref<Filters>({ search: '', status: '', workMode: '', source: '' })

  const filtered = computed(() => {
    const q = filters.value.search.trim().toLowerCase()
    return applications.value.filter(
      (a) =>
        (!q || `${a.role_title} ${a.company_name} ${a.location}`.toLowerCase().includes(q)) &&
        (!filters.value.status || a.status === filters.value.status) &&
        (!filters.value.workMode || a.work_mode === filters.value.workMode) &&
        (!filters.value.source || a.source === filters.value.source),
    )
  })
  const board = computed(() =>
    STATUSES.map((s) => ({ ...s, items: filtered.value.filter((a) => a.status === s.value) })),
  )
  const followUpsDue = computed(() => applications.value.filter((a) => a.is_follow_up_due))
  const sources = computed(() => [
    ...new Set(applications.value.map((a) => a.source).filter(Boolean)),
  ])

  async function loadAll() {
    loading.value = true
    error.value = ''
    try {
      ;[applications.value, companies.value, interviews.value] = await Promise.all([
        api.listApplications(),
        api.listCompanies(),
        api.listInterviews(),
      ])
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load data'
    } finally {
      loading.value = false
    }
  }

  async function moveApplication(id: number, status: ApplicationStatus) {
    const prev = applications.value.find((a) => a.id === id)
    if (!prev || prev.status === status) return
    const old = prev.status
    prev.status = status // optimistic; roll back on failure
    try {
      await api.updateApplication(id, { status })
    } catch (e) {
      prev.status = old
      error.value = e instanceof Error ? e.message : 'Move failed'
    }
  }

  async function createApplication(payload: ApplicationPayload) {
    applications.value = [await api.createApplication(payload), ...applications.value]
  }
  async function updateApplication(id: number, payload: Partial<ApplicationPayload>) {
    const updated = await api.updateApplication(id, payload)
    applications.value = applications.value.map((a) => (a.id === id ? { ...a, ...updated } : a))
  }
  async function deleteApplication(id: number) {
    await api.deleteApplication(id)
    applications.value = applications.value.filter((a) => a.id !== id)
  }
  async function createCompany(payload: CompanyPayload) {
    const c = await api.createCompany(payload)
    companies.value = [...companies.value, c].sort((a, b) => a.name.localeCompare(b.name))
    return c
  }
  async function deleteCompany(id: number) {
    await api.deleteCompany(id)
    companies.value = companies.value.filter((c) => c.id !== id)
    applications.value = applications.value.filter((a) => a.company !== id)
  }
  async function createInterview(payload: InterviewPayload) {
    interviews.value = [...interviews.value, await api.createInterview(payload)].sort((a, b) =>
      a.scheduled_at.localeCompare(b.scheduled_at),
    )
  }
  async function deleteInterview(id: number) {
    await api.deleteInterview(id)
    interviews.value = interviews.value.filter((i) => i.id !== id)
  }

  return {
    applications,
    companies,
    interviews,
    loading,
    error,
    filters,
    filtered,
    board,
    followUpsDue,
    sources,
    loadAll,
    moveApplication,
    createApplication,
    updateApplication,
    deleteApplication,
    createCompany,
    deleteCompany,
    createInterview,
    deleteInterview,
  }
})
