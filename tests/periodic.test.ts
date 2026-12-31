import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { cells, colors, compactOrder, delta } from '../public/src/periodic'
import { TableLink } from '../public/src/PeriodicTable'
import { materialIds, material, percent, axes } from '../public/src/impact'
import { records, csv } from '../scripts/recycling-data'
import { routes, SITE } from '../public/src/routes'

test('Both table previews use the chart order and verdict colors in one link', () => {
  for (const compact of [false, true]) {
    const html = renderToStaticMarkup(createElement(TableLink, { compact }))
    assert.equal(html.match(/<a\b/g)?.length, 1)
    assert.match(html, /href="\/materials\/periodic"/)
    assert.match(html, /class="periodic-preview" aria-hidden="true"/)
    assert.match(html, /Periodic table/i)
    const tiles = Array.from(
      html.matchAll(/<span class="(lower|higher|mixed|open)">([^<]*)<\/span>/g),
      ([, color, label]) => [color, label],
    )
    assert.deepEqual(
      tiles,
      cells.map(({ r, symbol }) => [colors[r.ruling], compact ? '' : symbol]),
    )
  }
})

test('Table covers the full guide with each study and mobile pair in its correct place', () => {
  assert.equal(cells.length, 36)
  assert.deepEqual(new Set(cells.map((c) => c.id)), new Set(materialIds))
  assert.equal(new Set(cells.map((c) => c.href)).size, cells.length)
  assert.deepEqual(
    [...compactOrder].sort((a, b) => a - b),
    compactOrder.map((_, i) => i),
  )
  for (const id of ['pet', 'hdpe', 'pp', 'ldpe', 'carton', 'glass']) {
    const coords = compactOrder.flatMap((position, i) =>
      cells[position].id === id ? [i] : [],
    )
    assert.equal(coords.length, 2)
    assert.equal(coords[1] - coords[0], 1)
    assert.equal(coords[0] % 2, 0)
  }
  for (const c of cells) {
    const u = new URL(c.href, SITE)
    assert.ok(routes[u.pathname])
    if (c.index)
      assert.equal(u.searchParams.get('route'), c.r.route.toLowerCase())
    if (c.call.label === 'Landfill') assert.equal(c.r.ruling, 'Unknown')
  }
  for (const [name, w, h] of [
    ['periodic-table', 2560, 3200],
    ['periodic-preview', 1200, 630],
  ] as const) {
    const png = readFileSync('public/static/images/' + name + '.png')
    assert(png.length < 5 * 1024 * 1024)
    assert.equal(png.readUInt32BE(16), w)
    assert.equal(png.readUInt32BE(20), h)
  }
})

test('Paired routes preserve the source result, including one-sided observations and directions', () => {
  const results = (id: string) =>
    cells.filter((c) => c.id === id).map((c) => axes.map((k) => delta(c.r, k)))
  assert.deepEqual(results('hdpe'), [
    ['−94%', '−20%', '+391%', '−78%'],
    ['+19%', '+39%', '+1264%', '+89%'],
  ])
  assert.deepEqual(results('glass'), [
    ['−33%', '—', '—', '−35%'],
    ['↑', '—', '↑', '↑'],
  ])
  assert.deepEqual(results('carton'), [
    ['↓', '—', '↓', '↓'],
    ['↑', '—', '—', '↑'],
  ])
  assert.deepEqual(results('capsules'), [['—', '—', '—', '—']])
  for (const [id, p] of [
    ['paper', 40.3],
    ['board', 6.5],
  ] as const)
    assert.match(cells.find((c) => c.id === id)!.detail, new RegExp(p + '%'))
})

test('The rejected format is separate from energy, chemical and final disposal claims', () => {
  const rows = records().filter((r) =>
    ['Loose sheets and seals', 'Used cling wrap'].includes(r.process),
  )
  assert.equal(rows.length, 2)
  for (const row of rows) {
    assert.equal(row.household_action, 'Not recyclable')
    assert.equal(row.assumed_destination, '')
    assert.equal(row.impact_verdict, 'Unknown')
    assert.equal(row.chemical_burden, 'unknown')
    assert.equal(row.net_negative_efficiency, 'unknown')
    assert.equal(row.loss_pct, undefined)
  }
  assert.equal(
    records().find((r) => r.process === 'Formed trays')?.household_action,
    'Separate',
  )
  assert.equal(
    cells.find((c) => c.id === 'foil')!.href,
    '/check/foil#comparison',
  )
})
test('Download includes every report in study units, with no imputed comparisons', () => {
  const rows = records()
  assert.equal(
    rows.length,
    materialIds.flatMap((id) => material(id).reports).length,
  )
  assert.equal(rows.filter((row) => row.example).length, cells.length)
  assert.equal(new Set(rows.map((r) => r.report_url)).size, rows.length)
  for (const row of rows) {
    const r = material(row.material_id).reports.find(
      (r) => r.route === row.process,
    )!
    const data: Record<string, unknown> = row
    for (const k of axes) {
      const metric = (field: string) => data[k + '_' + field]
      assert.equal(metric('route'), r[k]?.[0])
      assert.equal(metric('reference'), r[k]?.[1])
      assert.equal(metric('change_pct'), r[k] ? percent(r[k]!) : undefined)
      if (!r[k]) assert.equal(metric('direction'), r.trend?.[k])
    }
    assert(row.sources.startsWith('https://'))
    if (row.assumed_destination) assert.equal(row.impact_verdict, 'Unknown')
  }
  assert.equal(csv().trimEnd().split('\r\n').length, rows.length + 1)
})
