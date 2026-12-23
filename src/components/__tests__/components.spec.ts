import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ApplicationCard from '../ApplicationCard.vue'
import ApplicationForm from '../ApplicationForm.vue'
import KanbanBoard from '../KanbanBoard.vue'
import { demoApplications, demoCompanies } from '@/api/demo'
import { STATUSES } from '@/types'
import { isValidUrl, salaryRange } from '@/utils/format'

describe('ApplicationCard', () => {
  it('renders role/company and emits edit', async () => {
    const w = mount(ApplicationCard, { props: { application: demoApplications[0] } })
    expect(w.text()).toContain('Backend Engineer')
    expect(w.text()).toContain('Acme Cloud')
    await w.findAll('button')[0].trigger('click')
    expect(w.emitted('edit')).toBeTruthy()
  })
})
describe('KanbanBoard', () => {
  it('renders all status columns with counts', () => {
    const columns = STATUSES.map((s) => ({
      ...s,
      items: demoApplications.filter((a) => a.status === s.value),
    }))
    const w = mount(KanbanBoard, { props: { columns } })
    expect(w.findAll('section')).toHaveLength(7)
    expect(w.get('[data-testid="column-offer"]').text()).toContain('1')
  })
})
describe('ApplicationForm validation', () => {
  it('blocks submit without a role title', async () => {
    const w = mount(ApplicationForm, { props: { companies: demoCompanies } })
    await w.find('form').trigger('submit')
    expect(w.emitted('submit')).toBeFalsy()
    expect(w.text()).toContain('Role title is required')
  })
  it('emits a valid payload', async () => {
    const w = mount(ApplicationForm, { props: { companies: demoCompanies } })
    await w.get('#role').setValue('Backend Engineer')
    await w.find('form').trigger('submit')
    expect(w.emitted('submit')?.[0][0]).toMatchObject({ role_title: 'Backend Engineer' })
  })
})
describe('format utils', () => {
  it('validates urls and salary ranges', () => {
    expect(isValidUrl('')).toBe(true)
    expect(isValidUrl('https://example.com')).toBe(true)
    expect(isValidUrl('javascript:alert(1)')).toBe(false)
    expect(salaryRange('1000', '2000', 'USD')).toContain('USD')
    expect(salaryRange(null, null, 'USD')).toBe('')
  })
})
