import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import sources from '../public/data/sources.json'
import { CartonLedger, cartonCountries } from '../public/src/CartonLedger'
import { country, places } from '../public/src/rules'
import { Stats } from '../public/src/Stats'
import { UsUnits } from '../public/src/units'

const page = (key: string, fresh = false) =>
  renderToStaticMarkup(
    createElement(CartonLedger, { place: country(key)!, fresh }),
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
test('The output model follows the selected country and carton type', () => {
  assert.match(page('DE'), /32.2–44.4 lb.*69.5%/)
  assert.doesNotMatch(page('DE'), /No estimate for/)
  assert.match(page('PL'), /No estimate for Poland/)
  assert.doesNotMatch(page('PL'), /ledger-total|ledger-rows|32.2–44.4/)
  assert.match(page('ES'), /No estimate for Spain.*2012/)
  assert.match(page('us'), /3.6–6.3 lb.*100 lb.*8.46%/)
  assert.match(page('us', true), /3.8–6.5 lb.*100 lb.*chilled/)
  assert.doesNotMatch(page('FR', true), /Aluminum/)
  assert.match(
    page('us'),
    /Paper fiber.*3.1–5.1 lb.*Plastic.*0.1–1.3 lb.*Aluminum.*0–0.3 lb/,
  )
})

test('All carton estimates live inside the closed math disclosure', () => {
  for (const place of places) {
    const html = renderToStaticMarkup(
      createElement(
        UsUnits.Provider,
        { value: place.region === 'US' },
        createElement(Stats, { place, id: 'carton' }),
      ),
    )
    assert.match(
      html,
      /<details><summary>Show the math.*?<section class="carton-ledger".*?<\/section>.*?<\/details>/,
      place.name,
    )
    assert.equal(html.split('class="carton-ledger"').length, 2, place.name)
    assert.doesNotMatch(html, /<details open|<select|Burned or buried after/)
    assert.equal(html.split('<button').length, 2)
    assert.match(html, /aria-label="Country for the output estimate"/)
    if (cartonCountries[place.country]) {
      assert.match(html, place.region === 'US' ? /per 100 lb/ : /per 100 kg/)
    } else {
      assert.match(html, /No estimate for/)
      assert.doesNotMatch(html, /ledger-total/)
    }
  }
  assert.doesNotMatch(
    renderToStaticMarkup(
      createElement(Stats, { place: country('us'), id: 'pizza' }),
    ),
    /carton-ledger/,
  )
})
