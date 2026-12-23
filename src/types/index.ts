export type ApplicationStatus =
  'saved' | 'applied' | 'screening' | 'interview' | 'offer' | 'rejected' | 'withdrawn'
export type WorkMode = 'remote' | 'hybrid' | 'onsite'
export type InterviewOutcome = 'pending' | 'passed' | 'failed' | 'cancelled'

export const STATUSES: { value: ApplicationStatus; label: string }[] = [
  { value: 'saved', label: 'Saved' },
  { value: 'applied', label: 'Applied' },
  { value: 'screening', label: 'Screening' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
]
export const statusLabel = (s: ApplicationStatus) => STATUSES.find((x) => x.value === s)?.label ?? s

export interface Company {
  id: number
  name: string
  website: string
  location: string
  notes: string
  created_at: string
  updated_at: string
}
export interface Interview {
  id: number
  application: number
  round_name: string
  scheduled_at: string
  interviewer: string
  meeting_url: string
  outcome: InterviewOutcome
  notes: string
  created_at: string
  updated_at: string
}
export interface JobApplication {
  id: number
  company: number
  company_name: string
  role_title: string
  job_url: string
  source: string
  status: ApplicationStatus
  work_mode: WorkMode
  location: string
  salary_min: string | null
  salary_max: string | null
  salary_currency: string
  applied_date: string | null
  next_follow_up: string | null
  resume_version: string
  notes: string
  is_follow_up_due: boolean
  interviews: Interview[]
  created_at: string
  updated_at: string
}
export type ApplicationPayload = Partial<
  Omit<
    JobApplication,
    'id' | 'company_name' | 'interviews' | 'is_follow_up_due' | 'created_at' | 'updated_at'
  >
> & { company: number; role_title: string }
export type CompanyPayload = Pick<Company, 'name' | 'website' | 'location' | 'notes'>
export type InterviewPayload = Pick<
  Interview,
  | 'application'
  | 'round_name'
  | 'scheduled_at'
  | 'interviewer'
  | 'meeting_url'
  | 'outcome'
  | 'notes'
>
export interface Paginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}
export interface TokenPair {
  access: string
  refresh: string
}
export interface Filters {
  search: string
  status: ApplicationStatus | ''
  workMode: WorkMode | ''
  source: string
}
