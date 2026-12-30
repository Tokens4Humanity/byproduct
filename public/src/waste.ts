import world from '../data/world.json'
import { kgPerLb, mass, number } from './units'

export const RAMP = [
  [235, 233, 228],
  [250, 232, 204],
  [250, 207, 143],
  [246, 170, 78],
  [237, 116, 56],
  [214, 62, 59],
  [151, 37, 88],
  [79, 29, 78],
]
export const economies = world.countries
export type Economy = (typeof economies)[number]
export const yearSeconds = 365 * 86400
// What a Waste 3.0, rounded global estimate. The adjusted total is intentionally
// independent of the partially harmonized country rows in the workbook.
export const worldTonnes = 2_560_000_000
export const perSecond = (tonnes: number, us: boolean) =>
  (tonnes * 1000) / (yearSeconds * (us ? kgPerLb : 1))
export function wasteRate(r: Economy, perPerson: boolean, us: boolean) {
  const v = perSecond(r.tonnes, us) * (perPerson ? 86400 / r.people : 1)
  return (
    number(v, v < 1 ? 3 : v < 10 ? 2 : v < 100 ? 1 : 0) +
    ' ' +
    mass(us) +
    (perPerson ? '/day' : '/sec')
  )
}
export const magnitude = (r: Economy, perPerson: boolean) =>
  perPerson ? (r.tonnes * 1000) / (365 * r.people) : r.tonnes
export function ranking(perPerson: boolean) {
  return economies
    .map((_, i) => i)
    .sort(
      (a, b) =>
        magnitude(economies[b], perPerson) - magnitude(economies[a], perPerson),
    )
}
export function heat(i: number, perPerson: boolean) {
  if (i < 0) return 0
  const n = magnitude(economies[i], perPerson)
  const levels = perPerson
    ? [0.35, 0.65, 0.9, 1.3, 1.8, 2.4]
    : [1e6, 4e6, 12e6, 27e6, 50e6, 160e6]
  return 1 + levels.filter((c) => n >= c).length
}
// The globe transforms the surface about a fixed world-up axis, then tilts
// the camera. Positive screen Y raises camera elevation.
export type Orbit = { az: number; el: number }
export function orbitBy(start: Orbit, x: number, y: number): Orbit {
  return { az: start.az + x, el: Math.max(-90, Math.min(90, start.el + y)) }
}
