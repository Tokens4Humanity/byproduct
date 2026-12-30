import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import sources from '../public/data/sources.json'
import { CartonLedger, cartonCountries } from '../public/src/CartonLedger'
import { country } from '../public/src/rules'

const page = (key: string, fresh = false) =>
  renderToStaticMarkup(
    createElement(CartonLedger, { place: country(key)!, fresh, set() {} }),
  )
test('Every gram of a carton is shown somewhere', () => {
  for (const [code, c] of Object.entries(cartonCountries)) {
    for (const key of c.refs) assert(sources[key], key)
    for (const pack of [c.fresh, c.long]) {
      let total = 0
      for (const l of Object.values(pack.layers)) {
        const parts = [l.back, l.unknown, l.mill, l.after, l.never]
        assert(parts.every((n) => n >= 0))
        assert(Math.abs(l.back + l.unknown - l.range[2]) < 0.11, code)
        total += parts.reduce((a, b) => a + b)
      }
      assert(Math.abs(total - 100) < 0.6, code + ' ' + total)
      assert(pack.back[2] < c.reported, code)
    }
    assert(!('aluminum' in c.fresh.layers) && 'aluminum' in c.long.layers)
  }
})
test('The carton ledger opens on the chosen country and admits a gap', () => {
  assert.match(page('DE'), /32–44 lb.*Germany reports 70%/)
  assert.doesNotMatch(page('DE'), /no usable figure/)
  assert.match(
    page('PL'),
    /no usable figure for Poland.*Here is Germany instead/,
  )
  assert.match(page('ES'), /no usable figure for Spain.*2012/)
  assert.match(page('us'), /100 lb.*United States reports 8%/)
  assert.match(page('us'), /modeled from 2017 to 2022 studies/)
  assert.match(page('DE'), /Germany reports one rate for both types/)
  assert.doesNotMatch(page('FR', true), /Aluminum/)
})
