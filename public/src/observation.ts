import records from '../data/reviews.json'

type Observation = {
  id: string
  type: string
  status: string
  dates: { s1: string; s2: string; date: string; radarDate: string }[]
}
export type Confirmation = {
  site: string
  type: 'Expansion' | 'Dumping' | 'Capping' | 'Closure' | 'Remediation'
  source: string
  date: string
  reviewedBy: string
  scenes: string[]
  finding: string
}

export const control = (o: Observation) =>
  o.type !== 'landfill' && o.type !== 'candidate-site'
export const sceneIds = (o: Observation) => o.dates.flatMap((d) => [d.s2, d.s1])
export function revealedCells(surface: { prefix: number[] }, split: number) {
  const last = surface.prefix.length - 1
  const column = Math.max(0, Math.min(last, Math.round((last * split) / 100)))
  return surface.prefix[last] - surface.prefix[column]
}
function reviewDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  const day = new Date(date + 'T00:00:00Z')
  return (
    Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === date
  )
}
function independent(source: string) {
  try {
    const u = new URL(source)
    return (
      u.protocol === 'https:' &&
      u.pathname !== '/' &&
      !u.username &&
      !u.password &&
      ![
        'byproduct.io',
        'www.byproduct.io',
        'planetarycomputer.microsoft.com',
      ].includes(u.hostname)
    )
  } catch {
    return false
  }
}
// A review is valid only for the precise acquisition pair that the reviewer examined.
export function reviewed(
  o: Observation,
  reviews: Confirmation[] = records as Confirmation[],
) {
  if (control(o) || o.status !== 'candidate') return
  const scenes = sceneIds(o)
  const latest = o.dates
    .flatMap((x) => [x.date, x.radarDate])
    .sort()
    .at(-1)!
  return reviews.find(
    (r) =>
      r.site === o.id &&
      r.scenes?.length === scenes.length &&
      scenes.every((id, i) => r.scenes[i] === id) &&
      ['Expansion', 'Dumping', 'Capping', 'Closure', 'Remediation'].includes(
        r.type,
      ) &&
      independent(r.source) &&
      reviewDate(r.date) &&
      r.date >= latest &&
      r.date <= new Date().toISOString().slice(0, 10) &&
      !!r.reviewedBy?.trim() &&
      !!r.finding?.trim(),
  )
}
