import { createContext, useContext } from 'react'
import { unitFor, type Axis, type Pair, type Report } from './impact'

// The selector controls display units only. Keep the study values and their
// original denominators intact for the calculations and evidence record.
export const UsUnits = createContext(true)
export const useUS = () => useContext(UsUnits)
export const kgPerLb = 0.45359237
const kWhPerBtu = 1055.05585262 / 3_600_000
export const number = (n: number, digits = 4) =>
  n.toLocaleString('en-US', { maximumFractionDigits: digits })
export const mass = (us: boolean) => (us ? 'lb' : 'kg')
export function intensity(r: Report, axis: Axis, us: boolean) {
  const values = r[axis]
  if (!values) return
  const suffix = unitFor(r, axis)
  const unit = mass(us)
  const kgPerUnit = us ? kgPerLb : 1
  const lbPerUnit = us ? 1 : 1 / kgPerLb
  function pair(factor: number, label: string) {
    return { values: values!.map((n) => n * factor) as Pair, label }
  }
  switch (suffix) {
    case 'MJ/kg':
      return pair(kgPerUnit / 3.6, 'kWh/' + unit)
    case 'MJ/year':
      return pair(1 / 3.6, 'kWh/year')
    case 'kg CO₂e/year':
      return pair(1 / kgPerUnit, unit + ' CO₂e/year')
    case 'index':
      return pair(1, 'new = 100')
    case 'million BTU/ton':
      return pair(500 * kWhPerBtu * lbPerUnit, 'kWh/' + unit)
    case '$/kg':
      return pair(kgPerUnit, '$/' + unit)
    case 'µCTUh/kg':
      return pair(kgPerUnit, 'µCTUh/' + unit)
    // When both weights are converted to pounds, their ratio stays the same.
    case 'kg CO₂e/kg':
      return pair(1, unit + ' CO₂e/' + unit)
    case 't CO₂e/ton':
      return pair(1000 / (2000 * kgPerLb), unit + ' CO₂e/' + unit)
    default:
      return pair(1, suffix || '')
  }
}
export function batchChemicals(input: string, us: boolean) {
  if (!us || !input.includes('per kg of output')) return input
  // 1 g/kg is also 1 lb per thousand lb. Keep small doses readable.
  return input
    .replace(
      /([0-9.]+) (kg|g) /g,
      (_, n, u) => number(Number(n) * (u === 'kg' ? 1000 : 1)) + ' lb ',
    )
    .replace('per kg of output', 'per 1,000 lb of output')
}
export function plantMass(shortTons: number, us: boolean) {
  const lbs = shortTons * 2000
  const scaled = us ? lbs : lbs * kgPerLb
  return number(scaled, 0) + ' ' + mass(us)
}
export const area = (cells: number, us: boolean) =>
  number((cells * 100) / (us ? 4046.8564224 : 10000), 2) +
  (us ? ' acres' : ' ha')
const litresPerGallon = 3.785411784
const kmPerMile = 1.609344
// A study figure in grams per liter is also kilograms per 1,000 liters.
export function perBatch(us: boolean) {
  return {
    unit: mass(us),
    batch: us ? '1,000 gallons' : '1,000 liters',
    of: (gramsPerLiter: number) =>
      us ? (gramsPerLiter * litresPerGallon) / kgPerLb : gramsPerLiter,
  }
}
export const distance = (km: number, us: boolean) =>
  number(us ? km / kmPerMile : km, 0) + (us ? ' miles' : ' km')
export const weight = (grams: number, us: boolean) =>
  us
    ? number(grams / ((kgPerLb * 1000) / 16), 1) + ' oz'
    : number(grams, 1) + ' g'
