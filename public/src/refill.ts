import data from '../data/refill.json'

// Every result is per litre of water delivered, in the unit of the impact.
// Grams per litre are the same number as kilograms per 1,000 litres.
export type Water = 'still' | 'sparkling'
export type Impact = 'co2' | 'fossil' | 'particles' | 'acid'
type System = 'glass' | 'pet'
type Bound = 'exact' | 'atMost' | 'atLeast'

// The paper does not say how much of the glass totals is the bottle itself.
// Whole-fill answers are tested with this share going down to this value.
export const LOWEST_SHARE = 0.35

// Stages are in this order: packaging, bottling plant, transport, end of life.
function stages(impact: Impact, water: Water) {
  const row = data.impacts[impact][water]
  const [made, plant, road, end] = row.glass
  return {
    bottle: made + end,
    plant,
    road,
    pet: row.pet.reduce((sum, n) => sum + n, 0),
  }
}

// `share` of the packaging and end-of-life amount belongs to the glass bottle
// and is spread over its fills. The rest (cap, label, glue) is new each time.
export function glassAt(
  impact: Impact,
  water: Water,
  fills: number,
  share = 1,
): number {
  const { bottle, plant, road } = stages(impact, water)
  return (
    (1 - share) * bottle + (share * bottle * data.fills) / fills + plant + road
  )
}

export function petAt(impact: Impact, water: Water): number {
  return stages(impact, water).pet
}

function solve(bottle: number, room: number, share: number) {
  const left = room - (1 - share) * bottle
  return left > 0 ? (data.fills * share * bottle) / left : null
}

// Fills at which glass equals plastic. null means glass never catches up.
export function breakEven(
  impact: Impact,
  water: Water,
  share = 1,
): number | null {
  const { bottle, plant, road, pet } = stages(impact, water)
  return solve(bottle, pet - plant - road, share)
}

function whole(
  full: number | null,
  low: number | null,
): { fills: number; bound: Bound } {
  if (full === null) throw new Error('No break-even')
  const fills = Math.ceil(full)
  const other = low === null ? Infinity : Math.ceil(low)
  return {
    fills,
    bound: other === fills ? 'exact' : other < fills ? 'atMost' : 'atLeast',
  }
}

export function wholeFills(
  impact: Impact,
  water: Water,
): { fills: number; bound: Bound } {
  return whole(breakEven(impact, water), breakEven(impact, water, LOWEST_SHARE))
}

// Transport for still water at another delivery distance: a straight line
// through the study's two distances. Our estimate outside that range.
function roadAt(impact: Impact, system: System, km: number) {
  const far = data.impacts[impact].still[system][2]
  const near = data.impacts[impact].sparkling[system][2]
  const slope = (far - near) / (data.km.still - data.km.sparkling)
  return far + slope * (km - data.km.still)
}

export function glassAtKm(
  impact: Impact,
  km: number,
  fills: number,
  share = 1,
): number {
  return (
    glassAt(impact, 'still', fills, share) -
    stages(impact, 'still').road +
    roadAt(impact, 'glass', km)
  )
}

export function petAtKm(impact: Impact, km: number): number {
  return (
    petAt(impact, 'still') -
    data.impacts[impact].still.pet[2] +
    roadAt(impact, 'pet', km)
  )
}

export function breakEvenAtKm(
  impact: Impact,
  km: number,
  share = 1,
): number | null {
  const { bottle, plant } = stages(impact, 'still')
  const room = petAtKm(impact, km) - plant - roadAt(impact, 'glass', km)
  return solve(bottle, room, share)
}

// The first whole fill that beats plastic at a distance, and which way the
// unknown bottle share could move it.
export function fillsAtKm(
  impact: Impact,
  km: number,
): { fills: number; bound: Bound } {
  return whole(
    breakEvenAtKm(impact, km),
    breakEvenAtKm(impact, km, LOWEST_SHARE),
  )
}

// Average fills if the northern Italian loss rate stayed the same every round.
export function lossFills(): number {
  return 100 / (data.throwaway.lost + data.throwaway.rejected)
}
