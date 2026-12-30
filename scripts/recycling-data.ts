import {
  materialIds,
  material,
  axes,
  percent,
  reportPath,
  reportMaterial,
  unitFor,
  type Report,
  type Axis,
} from '../public/src/impact'
import { cells } from '../public/src/periodic'
import { verdict } from '../public/src/verdict'
import { SITE } from '../public/src/routes'
import sources from '../public/data/sources.json'

function metric(r: Report, key: Axis) {
  if (key === 'energy')
    return (
      r.energyMetric || (r.refs.includes('warm') ? 'Process energy' : 'Energy')
    )
  if (key === 'carbon')
    return r.refs.includes('warm') ? 'Energy-related CO₂e' : 'GHG emissions'
  if (key === 'chemicals')
    return (
      r.chemicalMetric ||
      (r.chemicals ? 'Potential human toxicity' : 'Chemicals')
    )
  return r.cost ? 'Minimum selling price' : 'Cost'
}
function axis(r: Report, key: Axis) {
  const pair = r[key]
  const note = r.measurements?.[key]
  const trend = pair
    ? pair[0] === pair[1]
      ? 'Even'
      : pair[0] > pair[1]
        ? 'Higher'
        : 'Lower'
    : r.trend?.[key]
  return {
    metric: metric(r, key),
    route: pair?.[0],
    reference: pair?.[1],
    unit: unitFor(r, key),
    change_pct: pair ? percent(pair) : undefined,
    direction: trend,
    observation: note ? note.value + ' · ' + note.caption : undefined,
  }
}

export function records() {
  return materialIds.flatMap((id) => {
    const m = material(id)
    return m.reports.map((r, index) => {
      const tile = cells.find((c) => c.id === id && c.index === index)
      const call = tile?.call ?? verdict(id, r)
      const measures = Object.fromEntries(
        axes.flatMap((k) =>
          Object.entries(axis(r, k)).map(([field, value]) => [
            k + '_' + field,
            value,
          ]),
        ),
      )
      return {
        family: m.group,
        material_id: id,
        material: reportMaterial(id, r),
        process: r.route,
        example: tile ? tile.symbol + ' · ' + tile.process : '',
        comparison: r.heading || 'Recycled vs. new',
        impact_verdict: r.ruling,
        household_action: r.ruling === 'Unknown' ? call.label : '',
        assumed_destination:
          call.label === 'Landfill' ? 'Landfill without a verified route' : '',
        net_negative_efficiency: r.net_negative_efficiency,
        chemical_burden: r.chemical_burden,
        ...measures,
        loss_pct: r.loss,
        loss_basis:
          id === 'wire'
            ? 'Combined copper wire stream across grades'
            : r.loss !== undefined
              ? r.lossBasis || 'input mass'
              : '',
        chemical_input: r.chemicalInput,
        scope: r.basis,
        limitations: [r.quality, r.energyNote, r.costNote, r.carbonNote]
          .filter(Boolean)
          .join(' '),
        report_url: SITE + reportPath(id, index),
        example_url: tile ? SITE + tile.href : '',
        sources: r.refs.map((ref) => sources[ref][1]).join(' | '),
      }
    })
  })
}
export function csv() {
  const rows = records()
  const encode = (values: unknown[]) =>
    values
      .map((v) => {
        if (v == null) return ''
        if (typeof v === 'number') return String(v)
        return '"' + String(v).replaceAll('"', '""') + '"'
      })
      .join(',')
  return (
    '\uFEFF' +
    [
      encode(Object.keys(rows[0])),
      ...rows.map((o) => encode(Object.values(o))),
    ].join('\r\n') +
    '\r\n'
  )
}
