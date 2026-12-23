import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useTrackerStore } from '../tracker'
import { demoApplications } from '@/api/demo'

vi.mock('@/api/client', () => ({
  DEMO_MODE: true,
  tokenStore: { access: 'x', refresh: 'y', save: vi.fn(), clear: vi.fn() },
  api: {
    listApplications: vi.fn(async () => structuredClone(demoApplications)),
    listCompanies: vi.fn(async () => []),
    listInterviews: vi.fn(async () => []),
    updateApplication: vi.fn(async (id: number, p: object) => ({ id, ...p })),
  },
}))

describe('tracker store', () => {
  beforeEach(() => setActivePinia(createPinia()))
  it('loads and groups applications into board columns', async () => {
    const store = useTrackerStore()
    await store.loadAll()
    expect(store.applications.length).toBe(demoApplications.length)
    expect(store.board.find((c) => c.value === 'interview')?.items).toHaveLength(1)
    expect(store.followUpsDue.length).toBeGreaterThan(0)
  })
  it('filters by search and work mode', async () => {
    const store = useTrackerStore()
    await store.loadAll()
    store.filters.search = 'acme'
    expect(store.filtered.every((a) => a.company_name === 'Acme Cloud')).toBe(true)
    store.filters = { search: '', status: '', workMode: 'hybrid', source: '' }
    expect(store.filtered).toHaveLength(1)
  })
  it('moves a card optimistically', async () => {
    const store = useTrackerStore()
    await store.loadAll()
    await store.moveApplication(3, 'applied')
    expect(store.applications.find((a) => a.id === 3)?.status).toBe('applied')
  })
})
