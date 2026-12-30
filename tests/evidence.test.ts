import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { createElement } from 'react'
import { categories, ids, items } from '../public/src/catalog'
import {
  axes,
  change,
  itemMaterial,
  material,
  materialIds,
  rankHarm,
  unitFor,
} from '../public/src/impact'
import { stories } from '../public/src/stories'
import { country, places } from '../public/src/rules'
import { Stats, pct, usa, households } from '../public/src/Stats'
import { matches } from '../public/src/Materials'
import {
  intensity,
  kgPerLb,
  plantMass,
  batchChemicals,
} from '../public/src/units'
import data from '../public/data/europe.json'
import sources from '../public/data/sources.json'
import { routes } from '../public/src/routes'

test('Each question has a short verdict, photo, receipts and a path to the guide', () => {
  assert.deepEqual(
    new Set(categories),
    new Set(ids.map((id) => items[id].category)),
  )
  assert.equal(new Set(ids).size, ids.length)
  for (const id of ids) {
    const story = stories[id]
    assert(existsSync('public/static/images/' + id + '.webp'))
    assert(items[id].practice && items[id].endpoint && items[id].trap)
    assert(story.title && story.theory && story.reality && story.move)
    assert(story.reality.length < 180)
    assert(ids.includes(story.next))
    assert(story.evidence.length && items[id].refs.length)
    for (const key of [...story.evidence, ...items[id].refs])
      assert(sources[key], key)
    assert(routes['/check/' + id] && routes['/materials/' + itemMaterial[id]])
  }
  for (const [name, url] of Object.values(sources)) {
    assert(name.length && new URL(url).protocol === 'https:')
  }
})
test('Search distinguishes Tetra Pak from shipping board, foil from cans and a pouch from plain film', () => {
  for (const q of ['milk box', 'Tetra Pak', 'tetrapak', 'UHT'])
    assert(matches('carton', q), q)
  assert(matches('pizza', 'pizza cardboard'))
  assert(matches('yogurt', 'iogurt'))
  assert(matches('pouch', 'chips'))
  assert.notEqual(itemMaterial.box, itemMaterial.carton)
  assert.notEqual(itemMaterial.bag, itemMaterial.pouch)
  assert.notEqual(itemMaterial.lid, itemMaterial.can)
})
test('All process comparisons have sources, burdens and units. A missing pair stays missing.', () => {
  for (const id of materialIds) {
    const m = material(id)
    assert(m.reports.length > 0)
    assert.equal(new Set(m.reports.map((r) => r.route)).size, m.reports.length)
    for (const r of m.reports) {
      assert(r.refs.length && r.refs.every((ref) => sources[ref]))
      assert(r.basis && r.chemicalInput && r.reason)
      assert([true, false, 'unknown'].includes(r.net_negative_efficiency))
      assert(['high', 'lower', 'unknown'].includes(r.chemical_burden))
      if (r.loss !== undefined) assert(r.loss >= 0 && r.loss <= 100)
      for (const axis of axes) {
        const pair = r[axis]
        if (!pair) {
          assert.equal(intensity(r, axis, true), undefined)
          continue
        }
        assert(pair.every(Number.isFinite) && pair[1] > 0)
        assert(unitFor(r, axis), axis)
        for (const us of [false, true]) {
          const v = intensity(r, axis, us)!
          assert(v.label)
          assert(
            Math.abs(v.values[0] / v.values[1] - pair[0] / pair[1]) < 1e-10,
          )
        }
      }
      if (r.ruling === 'Bad trade')
        assert(r.net_negative_efficiency === true && rankHarm(r))
      if (r.ruling === 'Lower burden') assert(!rankHarm(r))
    }
  }
})
test('A step with less energy can produce more CO₂', () => {
  const paper = material('paper').reports[0]
  assert.equal(paper.loss, 40.3)
  assert.equal(change(paper.energy!), '−46%')
  assert.equal(change(paper.carbon!), '+38%')
  assert.equal(paper.ruling, 'Mixed')
  const pet = material('pet').reports.find((r) => r.route === 'Enzymatic')!
  assert.equal(change(pet.energy!), '−41%')
  assert.equal(change(pet.carbon!), '+16%')
  assert.equal(change(pet.cost!), '+69%')
  assert.equal(change(pet.chemicals!), '+150%')
  assert.equal(pet.net_negative_efficiency, true)
  assert.equal(pet.chemical_burden, 'high')
  assert.equal(material('aluminum').reports[0].loss, undefined)
})
test('Convert the denominator too. 1 kg CO₂e/kg = 1 lb CO₂e/lb.', () => {
  const r = material('pet').reports[0]
  assert.deepEqual(intensity(r, 'carbon', true)!.values, r.carbon)
  assert.equal(intensity(r, 'cost', true)!.values[0], r.cost![0] * kgPerLb)
  assert.equal(intensity(r, 'cost', false)!.values[0], r.cost![0])
  assert.equal(plantMass(1, true), '2,000 lb')
  assert.equal(plantMass(1, false), '907 kg')
  assert.match(batchChemicals(r.chemicalInput, true), /10.9 lb .* per 1,000 lb/)
  const g = material('glass').reports[0]
  assert(
    Math.abs(
      intensity(g, 'carbon', true)!.values[0] -
        (0.24 * 1000) / (kgPerLb * 2000),
    ) < 1e-7,
  )
})
test('Twenty-seven EU members, EU aggregate and US keep their own rates and missing-data flags', () => {
  assert.equal(places.length, 29)
  assert.equal(new Set(places.map((p) => p.key)).size, 29)
  assert.equal(country('warsaw').key, 'PL')
  assert.equal(country('pdx').key, 'us')
  assert.equal(country('pl').key, 'PL')
  assert.deepEqual(data.PL.W150102.rate, [56, 'p'])
  assert.deepEqual(data.EU27_2020.W150102.rate, [42.3, 'i'])
  assert.equal(data.RO.W150102.rate[0], null)
  for (const place of places)
    for (const id of ids) {
      const html = renderToString(createElement(Stats, { place, id }))
      assert(!/NaN|undefined|Infinity/.test(html), place.key + ' ' + id)
    }
})
test('Reported US streams balance in their original units and years', () => {
  for (const [
    name,
    generated,
    recycled,
    burn,
    buried,
    other = 0,
  ] of Object.values(usa)) {
    if (recycled != null)
      assert(Math.abs(generated - recycled - burn - buried - other) <= 10, name)
  }
  for (const [, g, r] of Object.values(households)) assert(g >= r && r > 0)
  assert.equal(usa.lid![2], null)
  assert.equal(pct((households.pouch![2] / households.pouch![1]) * 100), '<1%')
  assert.equal(pct((households.carton![2] / households.carton![1]) * 100), '8%')
  assert.equal(pct(0), '0%')
})
