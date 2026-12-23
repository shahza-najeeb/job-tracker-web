import type {
  ApplicationPayload,
  Company,
  CompanyPayload,
  Interview,
  InterviewPayload,
  JobApplication,
  Paginated,
  TokenPair,
} from '@/types'
import { demoApplications, demoCompanies, demoInterviews } from './demo'

export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true'
const BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

const ACCESS_KEY = 'job-tracker.access'
const REFRESH_KEY = 'job-tracker.refresh'
export const tokenStore = {
  get access() {
    return localStorage.getItem(ACCESS_KEY)
  },
  get refresh() {
    return localStorage.getItem(REFRESH_KEY)
  },
  save(t: TokenPair) {
    localStorage.setItem(ACCESS_KEY, t.access)
    localStorage.setItem(REFRESH_KEY, t.refresh)
  },
  clear() {
    localStorage.removeItem(ACCESS_KEY)
    localStorage.removeItem(REFRESH_KEY)
  },
}

async function refreshAccess(): Promise<boolean> {
  if (!tokenStore.refresh) return false
  const res = await fetch(`${BASE}/api/auth/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh: tokenStore.refresh }),
  })
  if (!res.ok) return false
  const data = (await res.json()) as { access: string }
  localStorage.setItem(ACCESS_KEY, data.access)
  return true
}

async function request<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('Content-Type', 'application/json')
  if (tokenStore.access) headers.set('Authorization', `Bearer ${tokenStore.access}`)
  let res: Response
  try {
    res = await fetch(`${BASE}${path}`, { ...init, headers })
  } catch {
    throw new ApiError(0, 'Cannot reach the API. Is job-tracker-api running?')
  }
  if (res.status === 401 && retry && (await refreshAccess())) return request<T>(path, init, false)
  if (!res.ok) {
    let detail = `Request failed (${res.status})`
    try {
      const body = (await res.json()) as Record<string, unknown>
      detail = String(body.detail ?? Object.values(body).flat().join(' ') ?? detail)
    } catch {
      /* keep default */
    }
    throw new ApiError(res.status, detail)
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T)
}

let demoApps = structuredClone(demoApplications)
let demoCos = structuredClone(demoCompanies)
let demoIvs = structuredClone(demoInterviews)
const nextId = (xs: { id: number }[]) => Math.max(0, ...xs.map((x) => x.id)) + 1

export const api = {
  async login(username: string, password: string): Promise<TokenPair> {
    if (DEMO_MODE) {
      const t = { access: 'demo', refresh: 'demo' }
      tokenStore.save(t)
      return t
    }
    const t = await request<TokenPair>(
      '/api/auth/token/',
      {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      },
      false,
    )
    tokenStore.save(t)
    return t
  },
  async register(username: string, email: string, password: string) {
    if (DEMO_MODE) return this.login(username, password)
    await request(
      '/api/auth/register/',
      {
        method: 'POST',
        body: JSON.stringify({ username, email, password }),
      },
      false,
    )
    return this.login(username, password)
  },
  logout() {
    tokenStore.clear()
  },

  async listApplications(params: Record<string, string> = {}): Promise<JobApplication[]> {
    if (DEMO_MODE) return structuredClone(demoApps)
    const qs = new URLSearchParams({ page_size: '200', ...params }).toString()
    return (await request<Paginated<JobApplication>>(`/api/applications/?${qs}`)).results
  },
  async createApplication(payload: ApplicationPayload): Promise<JobApplication> {
    if (DEMO_MODE) {
      const co = demoCos.find((c) => c.id === payload.company)
      const created = {
        ...demoApps[0],
        ...payload,
        id: nextId(demoApps),
        company_name: co?.name ?? '',
        interviews: [],
      } as JobApplication
      demoApps = [created, ...demoApps]
      return structuredClone(created)
    }
    return request('/api/applications/', { method: 'POST', body: JSON.stringify(payload) })
  },
  async updateApplication(
    id: number,
    payload: Partial<ApplicationPayload>,
  ): Promise<JobApplication> {
    if (DEMO_MODE) {
      demoApps = demoApps.map((a) => (a.id === id ? { ...a, ...payload } : a))
      return structuredClone(demoApps.find((a) => a.id === id)!)
    }
    return request(`/api/applications/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) })
  },
  async deleteApplication(id: number): Promise<void> {
    if (DEMO_MODE) {
      demoApps = demoApps.filter((a) => a.id !== id)
      return
    }
    await request(`/api/applications/${id}/`, { method: 'DELETE' })
  },
  async stats(): Promise<Record<string, number>> {
    if (DEMO_MODE)
      return demoApps.reduce<Record<string, number>>(
        (m, a) => ((m[a.status] = (m[a.status] ?? 0) + 1), m),
        {},
      )
    return request('/api/applications/stats/')
  },

  async listCompanies(): Promise<Company[]> {
    if (DEMO_MODE) return structuredClone(demoCos)
    return (await request<Paginated<Company>>('/api/companies/?page_size=200')).results
  },
  async createCompany(payload: CompanyPayload): Promise<Company> {
    if (DEMO_MODE) {
      const c = { ...payload, id: nextId(demoCos), created_at: '', updated_at: '' }
      demoCos = [...demoCos, c]
      return structuredClone(c)
    }
    return request('/api/companies/', { method: 'POST', body: JSON.stringify(payload) })
  },
  async deleteCompany(id: number): Promise<void> {
    if (DEMO_MODE) {
      demoCos = demoCos.filter((c) => c.id !== id)
      return
    }
    await request(`/api/companies/${id}/`, { method: 'DELETE' })
  },

  async listInterviews(): Promise<Interview[]> {
    if (DEMO_MODE) return structuredClone(demoIvs)
    return (await request<Paginated<Interview>>('/api/interviews/?page_size=200')).results
  },
  async createInterview(payload: InterviewPayload): Promise<Interview> {
    if (DEMO_MODE) {
      const iv = { ...payload, id: nextId(demoIvs), created_at: '', updated_at: '' }
      demoIvs = [...demoIvs, iv]
      return structuredClone(iv)
    }
    return request('/api/interviews/', { method: 'POST', body: JSON.stringify(payload) })
  },
  async deleteInterview(id: number): Promise<void> {
    if (DEMO_MODE) {
      demoIvs = demoIvs.filter((i) => i.id !== id)
      return
    }
    await request(`/api/interviews/${id}/`, { method: 'DELETE' })
  },
}
