import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import sources from '../public/data/sources.json'
import { UsUnits, kgPerLb } from '../public/src/units'
import { CartonFiber, pulperPower } from '../public/src/CartonFiber'
import { material } from '../public/src/impact'
import pulping from '../public/data/carton-fiber.json'

test('The fiber panel prices only pulper power and keeps the yield trial separate', () => {
  const { dutchModel2021: m, repa2013: trial } = pulping
  assert.equal(m.fiberKg - m.rejectedFiberKg, m.pulpKg)
  assert.equal(trial.addedChemicals, false)
  assert.equal(trial.fiberYieldPct.length, 5)
  const price = (0.0871 + 0.0895) / 2
  for (const us of [true, false]) {
    const unit = us ? 'lb' : 'kg'
    const result = pulperPower(us)
    const kwh = (100 * (us ? kgPerLb : 1) * 370) / 438
    assert(Math.abs(result.electricity - kwh) < 1e-8)
    assert(Math.abs(result.euros - kwh * price) < 1e-8)
    assert(Math.abs(result.emissions - (100 * 370 * 0.48) / 438) < 1e-8)
    const html = renderToStaticMarkup(
      createElement(
        UsUnits.Provider,
        { value: us },
        createElement(CartonFiber),
      ),
    )
    assert.match(html, /77.3–99.5%/)
    assert.match(html, new RegExp('100 ' + unit + ' of recovered pulp'))
    assert.match(html, us ? /38.3 kWh.*≈€3.38/ : /84.5 kWh.*≈€7.46/)
    assert.match(html, new RegExp('None added.*40.5 ' + unit))
    assert.doesNotMatch(
      html,
      /12¢|axes-unknown|Net credit|Lower burden|Bad trade|0.195 kWh|0.431 kWh/,
    )
    for (const source of [
      ...trial.sources,
      ...m.sources,
      pulping.dutchNonHousehold2018.source,
    ]) {
      assert(
        html.includes(
          sources[source as keyof typeof sources][1].replaceAll('&', '&amp;'),
        ),
        source,
      )
    }
  }
  const whole = material('carton').reports
  assert.deepEqual(
    whole.map((r) => r.heading),
    ['Pulp it or burn it?', 'Roof board vs. trash', 'Tissue vs. trash'],
  )
  assert.deepEqual(
    whole.map((r) => r.cartonOutput),
    ['Paper pulp', 'Roofing board', 'Tissue paper'],
  )
  assert.match(whole[0].baseline!, /Netherlands.*burning/)
  assert(whole.slice(1).every((r) => r.baseline?.includes('Oregon')))
})
