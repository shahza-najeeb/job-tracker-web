export const formatDate = (iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(
        new Date(iso),
      )
    : '—'
export const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso))
export const salaryRange = (min: string | null, max: string | null, currency: string) => {
  if (!min && !max) return ''
  const f = (v: string) => `${currency} ${Number(v).toLocaleString('en-IN')}`
  return min && max ? `${f(min)} – ${f(max)}` : f((min ?? max)!)
}
export const isValidUrl = (v: string) => {
  if (!v) return true
  try {
    return ['http:', 'https:'].includes(new URL(v).protocol)
  } catch {
    return false
  }
}
