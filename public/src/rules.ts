import europe from '../data/europe.json'

export type Place = {
  key: string
  name: string
  country: string
  region: 'US' | 'EU'
}
export const places: Place[] = [
  { key: 'us', name: 'United States', country: 'US', region: 'US' },
  {
    key: 'EU27_2020',
    name: 'European Union',
    country: 'EU27_2020',
    region: 'EU',
  },
  ...Object.entries(europe)
    .filter(([key]) => key !== 'EU27_2020')
    .map(([key, { name }]) => ({
      name,
      key,
      country: key,
      region: 'EU' as const,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en')),
]
// Migrate previous links to their national context. No city result is a country rate.
export function country(key: string | null) {
  if (!key) return places[0]
  if (key === 'warsaw') key = 'PL'
  return (
    places.find((p) => p.key.toLowerCase() === key.toLowerCase()) ?? places[0]
  )
}
