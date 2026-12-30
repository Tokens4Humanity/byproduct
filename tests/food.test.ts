import test from 'node:test'
import assert from 'node:assert/strict'
import { foodPrep, hasPrep } from '../public/src/food'
import { country, places } from '../public/src/rules'
import { ids } from '../public/src/catalog'
import { itemPath, matches } from '../public/src/Materials'
import { suggest, specialHandling } from '../public/src/recognition'
import sources from '../public/data/sources.json'

test('Food questions connect to their own rinse checks from both search surfaces', () => {
  for (const [id, q] of [
    ['yogurt', 'Do I need to wash the yogurt plastic cup?'],
    ['lid', 'dirty yogurt lid'],
    ['jug', 'wash a plastic milk bottle'],
    ['glass', 'rinse glass milk bottles'],
    ['steel', 'wash a steel can'],
    ['carton', 'Should I wash my milk cartons?'],
    ['tray', 'food residue on trays'],
  ] as const) {
    assert(matches(id, q), q)
    assert.equal(itemPath(id, q), '/check/' + id + '?wash=1')
  }
  assert(!matches('jug', 'wash glass milk bottles'))
  assert(!matches('jug', 'wash the milk carton'))
  assert(!matches('carton', 'wash milk bottles'))
  assert.equal(itemPath('pump', 'hand wash'), '/check/pump')
  assert.equal(itemPath('jug', 'milk bottle'), '/check/jug')
})

test('All food checks show contrasting states and plant evidence in every market', () => {
  assert.equal(ids.filter(hasPrep).length, 13)
  for (const place of places)
    for (const id of ids) {
      const food = foodPrep(id, place)
      if (!food) continue
      assert(food.answer && food.process && food.sorting && food.picture)
      assert(food.ready && food.more && food.ready !== food.more)
      assert(food.refs.length >= 2 && food.refs.every((r) => sources[r]))
      if (place.key === 'PL') assert(!food.rinse)
    }
  const us = country('us')
  assert.match(foodPrep('jug', us)!.answer, /swish/)
  assert.match(foodPrep('jug', country('PL'))!.answer, /drain/)
  assert.match(foodPrep('jug', country('DE'))!.answer, /drain/)
  assert.match(foodPrep('yogurt', us)!.sorting, /100 sorted PP cups/)
  assert.match(foodPrep('carton', us)!.sorting, /Dutch sorters/)
  assert(!foodPrep('spray', us))
  assert(!foodPrep('battery', us))
})
test('Detergent and chemical labels block a milk jug guess', () => {
  const milk = {
    text: 'plastic milk bottle',
    matches: [{ id: 'jug' as const, score: 0.38 }],
    code: '',
    dark: false,
    failures: [],
    preview: '',
  }
  assert.equal(suggest(milk), 'jug')
  for (const text of [
    'Laundry detergent, HDPE bottle',
    'SODIUM HYPOCHLORITE',
    'bleach bottle',
    'fabric softener',
    'household cleaner',
  ]) {
    assert.equal(suggest({ ...milk, text }), undefined)
  }
  assert.equal(specialHandling('SODIUM HYPOCHLORITE'), 'chemicals')
})
