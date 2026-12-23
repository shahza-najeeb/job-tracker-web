import type { Company, Interview, JobApplication } from '@/types'

/** Fictional demo data used when VITE_DEMO_MODE=true or the API is unreachable. No real people/companies. */
const now = new Date().toISOString()
export const demoCompanies: Company[] = [
  {
    id: 1,
    name: 'Acme Cloud',
    website: 'https://example.com',
    location: 'Remote',
    notes: '',
    created_at: now,
    updated_at: now,
  },
  {
    id: 2,
    name: 'Northwind Labs',
    website: 'https://example.org',
    location: 'Remote (EU)',
    notes: '',
    created_at: now,
    updated_at: now,
  },
  {
    id: 3,
    name: 'Globex',
    website: '',
    location: 'Remote (Worldwide)',
    notes: '',
    created_at: now,
    updated_at: now,
  },
  {
    id: 4,
    name: 'Initech',
    website: '',
    location: 'Hybrid — Bengaluru',
    notes: '',
    created_at: now,
    updated_at: now,
  },
]
const app = (
  p: Partial<JobApplication> &
    Pick<JobApplication, 'id' | 'company' | 'company_name' | 'role_title' | 'status'>,
): JobApplication => ({
  job_url: '',
  source: 'Company site',
  work_mode: 'remote',
  location: 'Remote',
  salary_min: null,
  salary_max: null,
  salary_currency: 'USD',
  applied_date: null,
  next_follow_up: null,
  resume_version: 'backend-v2',
  notes: '',
  is_follow_up_due: false,
  interviews: [],
  created_at: now,
  updated_at: now,
  ...p,
})
export const demoApplications: JobApplication[] = [
  app({
    id: 1,
    company: 1,
    company_name: 'Acme Cloud',
    role_title: 'Backend Engineer',
    status: 'interview',
    source: 'LinkedIn',
  }),
  app({
    id: 2,
    company: 2,
    company_name: 'Northwind Labs',
    role_title: 'Python Developer',
    status: 'applied',
    is_follow_up_due: true,
  }),
  app({
    id: 3,
    company: 3,
    company_name: 'Globex',
    role_title: 'Full-Stack Developer',
    status: 'saved',
  }),
  app({
    id: 4,
    company: 4,
    company_name: 'Initech',
    role_title: 'Java Developer',
    status: 'screening',
    work_mode: 'hybrid',
    location: 'Bengaluru',
  }),
  app({
    id: 5,
    company: 1,
    company_name: 'Acme Cloud',
    role_title: 'Software Engineer',
    status: 'offer',
  }),
]
export const demoInterviews: Interview[] = [
  {
    id: 1,
    application: 1,
    round_name: 'Technical',
    scheduled_at: new Date(Date.now() + 864e5).toISOString(),
    interviewer: 'Demo Interviewer',
    meeting_url: '',
    outcome: 'pending',
    notes: 'System design + APIs',
    created_at: now,
    updated_at: now,
  },
]
