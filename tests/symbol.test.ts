import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import App from '../public/src/App'
import { Stats } from '../public/src/Stats'
import { country } from '../public/src/rules'
import {
  amounts,
  countries,
  euShares,
  groups,
  materials,
  thicker,
  usShares,
} from '../public/src/symbol'
import households from '../public/data/households.json'

const near = (actual: number | null, expected: number, within = 0.00005) =>
  assert(
    actual != null && Math.abs(actual - expected) < within,
    actual + ' is not ' + expected,
  )

test('Every arrow of a US symbol divides by the weight thrown out in the same row', () => {
  // Worked by hand from Figure 14, p. 24. The first arrow adds the sorting loss
  // drawn in Figure 13, p. 23.
  const [bottles, sold] = usShares('pet')
  near(sold, 0.2846) // 971,215 / 3,412,310
  near(bottles, 0.3154) // (971,215 + 105,000) / 3,412,310
  near(usShares('cardboard')[1], 0.3158) // 2,371,572 / 7,509,483
  near(usShares('film')[1], 0.00095, 0.00001) // 4,569 / 4,787,126
  near(usShares('steel')[1], 0.1929) // 231,156 / 1,198,282
})

test('Weight collected fits the sorting share that the study assumes', () => {
  assert.equal(materials.length, 14)
  for (const { key } of materials) {
    const row = households[key]
    const [collected, sold] = usShares(key)
    assert(collected! > sold! && collected! < 1, key)
    // All the loss of a group happens at a sorting plant. Deposit returns skip
    // the plant, so bottles and cans must lose less than the assumed share.
    const atMost = row.sold / row.sorts / row.generated
    if (row.deposit) assert(collected! < atMost, key)
    else near(collected, atMost, 0.001)
  }
})

test('A step without a published weight stays unknown on both sides of the Atlantic', () => {
  for (const { key } of materials) assert.equal(usShares(key)[2], null, key)
  for (const { code } of groups)
    for (const place of ['EU27_2020', 'DE', 'RO']) {
      const [collected, , made] = euShares(code, place)
      assert.equal(collected, null)
      assert.equal(made, null)
    }
  for (const place of ['BG', 'HU', 'RO'])
    assert.equal(euShares('W150102', place)[1], null, place)
  // 1,618,510 / 3,154,410 tonnes of German plastic packaging.
  near(euShares('W150102', 'DE')[1], 0.513, 0.0002)
})

test('Printed amounts add up to 100 and never round a trace to zero', () => {
  assert.deepEqual(amounts([0.3154, 0.2846, null]), [
    { kept: '32', lost: '68' },
    { kept: '28', lost: '72' },
    null,
  ])
  // Below ten, one decimal for the whole symbol so its arrows compare.
  assert.deepEqual(amounts([0.1201, 0.0846, null]), [
    { kept: '12.0', lost: '88.0' },
    { kept: '8.5', lost: '91.5' },
    null,
  ])
  assert.deepEqual(amounts([0.0024, 0.00095, null]), [
    { kept: '0.2', lost: '99.8' },
    { kept: '0.1', lost: '99.9' },
    null,
  ])
  assert.deepEqual(amounts([null, 0.0002, null])[1], {
    kept: '<0.1',
    lost: '>99.9',
  })
  assert.deepEqual(amounts([null, 0, null])[1], { kept: '0', lost: '100' })
  // Sweden reports 99.5% for paper. That is not everything.
  assert.deepEqual(amounts([null, 0.995, null])[1], {
    kept: '99.5',
    lost: '0.5',
  })
  // Cyprus credits 7,955 tonnes of steel against 3,453 thrown out.
  assert.deepEqual(amounts(euShares('W15010402', 'CY'))[1], {
    kept: '230',
    lost: null,
  })
})

test('A line widened to stay visible says by how much', () => {
  // The band is 9.41 units wide. At 6.25 px per unit it is 58.8 px, so 0.0954% is
  // 0.056 px. Two pixels are 36 times that.
  assert.equal(thicker(4569 / 4787126, 6.25), 36)
  assert.equal(thicker(0.2846, 6.25), 1) // 16.7 px
  assert.equal(thicker(0.0114, 6.25), 3) // 0.67 px
  assert.equal(thicker(null, 6.25), 1)
  assert.equal(thicker(0, 6.25), 1)
})

test('Countries that report more than 100% or nothing never lead the list', () => {
  const steel = countries('W15010402')
  assert.equal(steel.length, 27)
  assert(!steel.some((p) => p.country === 'EU27_2020'))
  assert.deepEqual(
    steel.slice(0, 2).map((p) => p.country),
    ['BE', 'NL'], // 98.8% and 97.2%
  )
  assert.deepEqual(
    steel.slice(-5).map((p) => p.country),
    ['CY', 'PL', 'BG', 'HU', 'RO'], // 230.4%, 109.3%, then no figures
  )
})

const page = (() => {
  const html = renderToString(createElement(App, { path: '/materials/symbol' }))
  return html.replace(/<!-- -->/g, '').replace(/&#x27;/g, '’')
})()
const text = page.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')

test('The page is complete before any script runs', () => {
  assert.match(text, /Theory .*100 lb collected/)
  assert.match(text, /Practice .*32 lb collected .*28 lb sold for recycling/)
  assert.match(text, /\? made into new things Not counted/)
  assert.match(text, /modeled estimates/i)
  assert.doesNotMatch(text, /NaN|undefined|Infinity|\bkg\b|tonne/)
})

test('Shoppers see plain names, and the study’s own group stays in the math', () => {
  for (const { key, name } of materials) {
    assert.doesNotMatch(name, /PET|HDPE|\bPP\b|polyprop|aseptic|rigid/i)
    assert(text.includes(name), name)
    assert(page.includes(households[key].group.replace('&', '&amp;')), key)
  }
})

test('The math shows the EPA rate a reader may know, with its own scope', () => {
  // EPA Table 8: 910 of 3,130 thousand tons of PET bottles and jars.
  assert.match(text, /EPA.{0,80}2018.{0,80}29\.1%/)
  assert.match(text, /shops, offices and schools/)
})

test('Small household shares agree on the item and its symbol', () => {
  for (const [id, key] of [['carton', 'carton'], ['yogurt', 'tub']] as const) {
    const stat = renderToString(createElement(Stats, { id, place: country('us') }))
    const sold = amounts(usShares(key))[1]!.kept
    assert(stat.includes('>' + sold + '%</strong>'), id)
  }
})

test('An item links to its symbol only when the study has its group', () => {
  const link = (id: Parameters<typeof Stats>[0]['id'], place = 'us') =>
    /materials\/symbol\?material=(\w+)/.exec(
      renderToString(createElement(Stats, { id, place: country(place) })),
    )?.[1]
  assert.equal(link('bottle'), 'pet')
  assert.equal(link('pizza'), 'cardboard')
  assert.equal(link('cling'), 'film')
  assert.equal(link('glass', 'DE'), 'glass')
  // A foil lid is not a can, and a phone is not packaging.
  assert.equal(link('lid'), undefined)
  assert.equal(link('lid', 'DE'), undefined)
  assert.equal(link('phone'), undefined)
})
