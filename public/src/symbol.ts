import europe from '../data/europe.json'
import households from '../data/households.json'
import type { Id } from './catalog'
import { places } from './rules'

export type MaterialKey = keyof typeof households
export type EuCode =
  'W150101' | 'W15010402' | 'W150107' | 'W15010401' | 'W150102'
type Material = {
  key: MaterialKey
  name: string
  eu: EuCode
  // Items in the checker that belong to this group. The first one is the link.
  items: Id[]
}

// What a shopper calls each group. The study's own name stays in the data.
export const materials: Material[] = [
  {
    key: 'cardboard',
    name: 'Cardboard boxes',
    eu: 'W150101',
    items: ['box', 'pizza'],
  },
  { key: 'paper', name: 'Mail and paper', eu: 'W150101', items: ['paper'] },
  {
    key: 'carton',
    name: 'Milk and juice cartons',
    eu: 'W150101',
    items: ['carton'],
  },
  {
    key: 'glass',
    name: 'Glass bottles and jars',
    eu: 'W150107',
    items: ['glass', 'jar'],
  },
  { key: 'steel', name: 'Steel cans', eu: 'W15010402', items: ['steel'] },
  { key: 'can', name: 'Aluminum cans', eu: 'W15010401', items: ['can'] },
  {
    key: 'pet',
    name: 'Plastic drink bottles',
    eu: 'W150102',
    items: ['bottle'],
  },
  {
    key: 'clear',
    name: 'Clear boxes and trays',
    eu: 'W150102',
    items: ['clamshell'],
  },
  { key: 'jug', name: 'Milk jugs', eu: 'W150102', items: ['jug'] },
  { key: 'detergent', name: 'Detergent bottles', eu: 'W150102', items: [] },
  {
    key: 'tub',
    name: 'Yogurt cups and tubs',
    eu: 'W150102',
    items: ['yogurt'],
  },
  {
    key: 'other',
    name: 'Plastics 3, 4, 6 and 7',
    eu: 'W150102',
    items: [],
  },
  { key: 'bulky', name: 'Buckets and baskets', eu: 'W150102', items: [] },
  {
    key: 'film',
    name: 'Bags and wrappers',
    eu: 'W150102',
    items: ['bag', 'cling', 'pouch'],
  },
]
materials.sort((a, b) => usShares(b.key)[1]! - usShares(a.key)[1]!)
export const groups: { code: EuCode; name: string }[] = [
  { code: 'W150101', name: 'Paper and cardboard' },
  { code: 'W15010402', name: 'Steel' },
  { code: 'W150107', name: 'Glass' },
  { code: 'W15010401', name: 'Aluminum' },
  { code: 'W150102', name: 'Plastic' },
]
export const materialFor = (id: Id) =>
  materials.find((m) => m.items.includes(id))

// The share of everything thrown out that completes each arrow. Every arrow in a
// symbol has the same denominator. null means its source gives no weight for it.
export type Share = number | null
export type Shares = [collected: Share, used: Share, made: Share]

export function usShares(key: MaterialKey): Shares {
  const { generated, sold, lost } = households[key]
  // The study stops when a buyer pays. It never weighs what a mill turns out.
  return [(sold + lost) / generated, sold / generated, null]
}
export function euShares(code: EuCode, place: string): Shares {
  // Eurostat counts the weight fed into recycling. This table holds no weight
  // collected before that and no weight coming out.
  const [rate] = europe[place as keyof typeof europe][code].rate
  return [null, typeof rate === 'number' ? rate / 100 : null, null]
}

export function countries(code: EuCode) {
  const rank = (place: string) => {
    const used = euShares(code, place)[1]
    // More recycled than thrown out is an accounting problem, not a record.
    return used == null ? -2 : used > 1 ? -1 : used
  }
  return places
    .filter((p) => p.region === 'EU' && p.country !== 'EU27_2020')
    .sort((a, b) => rank(b.country) - rank(a.country))
}

// Weight per 100 thrown out, as printed. The two parts always add up to 100.
export type Amount = { kept: string; lost: string | null } | null
export function amounts(shares: Shares): Amount[] {
  const fine = (s: Share) => !!s && (s < 0.0995 || (s > 0.99 && s < 1))
  const digits = shares.some(fine) ? 1 : 0
  return shares.map((share) => {
    if (share == null) return null
    if (share > 1) return { kept: (share * 100).toFixed(0), lost: null }
    if (share > 0 && share < 0.0005) return { kept: '<0.1', lost: '>99.9' }
    const kept = (share * 100).toFixed(digits)
    return { kept, lost: (100 - Number(kept)).toFixed(digits) }
  })
}

// The arrow is 9.41 units wide in the logo. That width is everything thrown out.
const BAND = 9.41
// The thinnest line that still shows, in pixels, on a big symbol and in a tile.
export const HAIRLINE = 2
export const TILE_HAIRLINE = 1.25
// The smallest share drawn at its true width.
export const trueFrom = (pixelsPerUnit: number, line = HAIRLINE) =>
  line / (BAND * pixelsPerUnit)
// How many times too wide a thinner line gets.
export function thicker(share: Share, pixelsPerUnit: number, line = HAIRLINE) {
  if (!share || share > 1 || !pixelsPerUnit) return 1
  const times = trueFrom(pixelsPerUnit, line) / share
  return times <= 1 ? 1 : Number(times.toPrecision(2))
}
