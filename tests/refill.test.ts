import assert from 'node:assert/strict'
import test from 'node:test'
import data from '../public/data/refill.json'
import sources from '../public/data/sources.json'
import {
  breakEven,
  breakEvenAtKm,
  fillsAtKm,
  glassAt,
  glassAtKm,
  lossFills,
  petAt,
  petAtKm,
  wholeFills,
  type Water,
} from '../public/src/refill'

const impacts = ['co2', 'fossil', 'particles', 'acid'] as const
const waters: Water[] = ['still', 'sparkling']
const close = (actual: number | null, expected: number, within = 0.05) => {
  assert.notEqual(actual, null)
  assert.ok(
    Math.abs((actual as number) - expected) < within,
    `${actual} is not close to ${expected}`,
  )
}

// Totals printed above the bars in Figure 4: glass, then plastic.
const printed = {
  co2: { still: [190.7, 188.5], sparkling: [166.1, 191.9] },
  fossil: { still: [61.2, 62.7], sparkling: [52.8, 64.0] },
  particles: { still: [306.8, 179.8], sparkling: [280.6, 178.5] },
  acid: { still: [752.0, 453.4], sparkling: [692.0, 456.6] },
}

test('the stages add up to the printed totals', () => {
  for (const impact of impacts)
    for (const water of waters) {
      const [glass, pet] = printed[impact][water]
      close(glassAt(impact, water, 7), glass, 0.15)
      close(petAt(impact, water), pet, 0.15)
      assert.equal(data.impacts[impact][water].glassTotal, glass)
      assert.equal(data.impacts[impact][water].petTotal, pet)
    }
})

test('still water CO2 at seven fills is about a tie, sparkling is not', () => {
  close(glassAt('co2', 'still', 7), 190.6)
  close(petAt('co2', 'still'), 188.6)
  close(glassAt('co2', 'sparkling', 7), 166.1)
  close(petAt('co2', 'sparkling'), 191.9)
  // Thrown out after one fill.
  close(glassAt('co2', 'still', 1), 614.8)
})

test('break-even fills when the whole glass amount is the bottle', () => {
  const expected = {
    co2: [7.2, 5.13],
    fossil: [6.54, 4.59],
    particles: [26.62, 17.23],
    acid: [21.46, 14.94],
  }
  for (const impact of impacts) {
    close(breakEven(impact, 'still'), expected[impact][0], 0.01)
    close(breakEven(impact, 'sparkling'), expected[impact][1], 0.01)
    // Glass and plastic are equal at the break-even point.
    for (const water of waters)
      close(
        glassAt(impact, water, breakEven(impact, water) as number),
        petAt(impact, water),
        1e-9,
      )
  }
})

test('break-even fills when part of the glass amount is new each time', () => {
  close(breakEven('co2', 'still', 0.5), 7.42, 0.01)
  close(breakEven('co2', 'still', 0.35), 7.62, 0.01)
  close(breakEven('co2', 'sparkling', 0.35), 3.43, 0.01)
  close(breakEven('fossil', 'still', 0.35), 5.83, 0.01)
  close(breakEven('fossil', 'sparkling', 0.35), 2.8, 0.01)
  close(glassAt('co2', 'still', 14, 0.5), 172.9)
})

test('null means glass never catches up', () => {
  for (const impact of ['particles', 'acid'] as const)
    for (const water of waters)
      assert.equal(breakEven(impact, water, 0.35), null)
})

test('whole fills and what kind of bound each one is', () => {
  const expected = {
    co2: [
      { fills: 8, bound: 'exact' },
      { fills: 6, bound: 'atMost' },
    ],
    fossil: [
      { fills: 7, bound: 'atMost' },
      { fills: 5, bound: 'atMost' },
    ],
    particles: [
      { fills: 27, bound: 'atLeast' },
      { fills: 18, bound: 'atLeast' },
    ],
    acid: [
      { fills: 22, bound: 'atLeast' },
      { fills: 15, bound: 'atLeast' },
    ],
  }
  for (const impact of impacts)
    assert.deepEqual(
      waters.map((water) => wholeFills(impact, water)),
      expected[impact],
      impact,
    )
})

test('distance changes the answer for still water', () => {
  // The two measured points come back unchanged.
  close(glassAtKm('co2', 213, 7), 190.6)
  close(petAtKm('co2', 213), 188.6)
  close(glassAtKm('co2', 150.3, 7), 166.1)
  close(petAtKm('co2', 150.3), 176.3)
  close(glassAtKm('co2', 400, 7), 263.66)
  close(glassAtKm('fossil', 213, 7), 61.2)
  close(petAtKm('fossil', 213), 62.7)
  const table = {
    co2: [
      [0, 4.49, 3.31],
      [100, 5.46, 4.47],
      [213, 7.2, 7.42],
      [300, 9.56, 15.07],
      [400, 15.32, null],
    ],
    fossil: [
      [0, 3.99, 2.79],
      [100, 4.88, 3.75],
      [213, 6.54, 6.14],
      [300, 8.86, 12.06],
      [400, 14.95, null],
    ],
  } as const
  for (const impact of ['co2', 'fossil'] as const)
    for (const [km, all, half] of table[impact]) {
      close(breakEvenAtKm(impact, km), all, 0.01)
      if (half === null) assert.equal(breakEvenAtKm(impact, km, 0.5), null)
      else close(breakEvenAtKm(impact, km, 0.5), half, 0.01)
    }
})

test('each distance label says which way it could move', () => {
  const labels = (impact: 'co2' | 'fossil') =>
    [100, 213, 300, 400].map((km) => {
      const { fills, bound } = fillsAtKm(impact, km)
      return `${bound} ${fills}`
    })
  assert.deepEqual(labels('co2'), [
    'atMost 6',
    'exact 8',
    'atLeast 10',
    'atLeast 16',
  ])
  assert.deepEqual(labels('fossil'), [
    'atMost 5',
    'atMost 7',
    'atLeast 9',
    'atLeast 15',
  ])
})

test('the sparkling distance follows Table 4, not the text', () => {
  assert.equal(data.km.sparkling, 150.3)
  assert.equal(data.kmText.sparkling, 186)
  close((213 * 255.0) / 361.3, data.km.sparkling)
  close((213 * 101.7) / 144.1, data.km.sparkling)
})

test('the northern Italian figures for throwaway glass', () => {
  close(lossFills(), 31.95, 0.01)
  assert.deepEqual(
    data.throwaway.ratio.map(([n, r]) => `${n}:${r}`).join(' '),
    '1:103 2:65 3:52 4:46 5:42 6:40 7:38 8:37 9:35 10:35 15:32 20:31 25:30 30:30',
  )
  assert.equal(data.throwaway.km, 200)
  assert.equal(data.throwaway.year, 2017)
  assert.equal(data.throwaway.cap, 30)
})

test('the plant figures match the paper', () => {
  assert.equal(data.glass, 450)
  assert.deepEqual(data.pet, { still: 22.8, sparkling: 25.7 })
  assert.equal(data.replaced, 0.14)
  assert.equal(data.fills, 7)
  assert.equal(data.local, 30)
})

test('each source is a labelled link', () => {
  for (const key of ['refillCase', 'refillFigure', 'refillGlass'] as const) {
    const [label, url] = sources[key]
    assert.ok(label.length > 10)
    assert.match(url, /^https:\/\//)
  }
})
