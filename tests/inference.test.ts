import test from 'node:test'
import assert from 'node:assert/strict'
import {
  interpret,
  suggest,
  rankSignals,
  type Scan,
  type Signals,
} from '../public/src/recognition'
import {
  estimate,
  families,
  consolidate,
  resinIds,
  type Component,
} from '../public/src/inference'
import { advice, details } from '../public/src/advice'
import vectors from '../public/static/forms.json'
import materials from '../public/static/surfaces.json'
import forms from '../research/vision/forms.json'
import surfaces from '../research/vision/materials.json'
import sources from '../public/data/sources.json'
import { ids } from '../public/src/catalog'

const blank: Scan = {
  preview: '',
  matches: [],
  text: '',
  code: '',
  dark: false,
  failures: [],
}
const scan = (signals: Partial<Signals>): Scan => ({
  ...blank,
  signals: { forms: [], surfaces: [], regions: [], ...signals },
})
const scissors: Scan = {
  ...scan({
    forms: [
      { id: 'scissors', score: 0.34 },
      { id: 'tool', score: 0.269 },
    ],
  }),
  matches: [
    { id: 'razor', score: 0.31 },
    { id: 'other', score: 0.24 },
  ],
}

test('Both independent vocabularies have usable embeddings and every hypothesis has an evidence route', () => {
  for (const [prompts, head] of [
    [forms, vectors],
    [surfaces, materials],
  ] as [Record<string, string[]>, Record<string, number[][]>][]) {
    assert.deepEqual(Object.keys(prompts).sort(), Object.keys(head).sort())
    for (const [id, vecs] of Object.entries(head)) {
      assert.equal(prompts[id].length, vecs.length)
      for (const v of vecs) {
        assert.equal(v.length, 512)
        assert(Math.abs(Math.hypot(...v) - 32767) < 2)
      }
      assert.equal(rankSignals(new Float32Array(vecs[0]), head)[0].id, id)
    }
  }
  assert.deepEqual(Object.keys(families).sort(), Object.keys(vectors).sort())
  for (const form of Object.keys(families) as (keyof typeof families)[]) {
    const guess = estimate(scan({ forms: [{ id: form, score: 0.36 }] }), '')
    for (const part of guess.pieces) {
      assert(details[part.id].icon && details[part.id].note)
      assert(!resinIds.includes(part.id), 'Shape alone cannot prove a resin')
    }
    for (const region of [true, false]) {
      const route = advice(guess, '', region)
      assert(
        route.action &&
          route.reason &&
          route.references.length &&
          route.references.every((k) => sources[k]),
      )
    }
  }
  for (const id of ids) {
    const read = estimate({ ...blank, matches: [{ id, score: 0.36 }] }, '')
    assert(read.pieces.length > 0)
    assert(read.pieces.every((m) => !resinIds.includes(m.id)))
  }
})
test('An absent product can beat the nearest catalog item and produce its own parts and action', () => {
  assert.equal(suggest(scissors), undefined)
  const guess = estimate(scissors, '')
  assert.equal(guess.name, 'Scissors')
  assert.deepEqual(
    guess.pieces.map((p) => p.id),
    ['metal', 'plastic'],
  )
  assert.match(advice(guess, '', false).action, /blades attached/)
  assert.equal(details.plastic.report, 'rigid')
  const marked = estimate(scissors, '05 PP 100% recyclable')
  assert.deepEqual(marked.pieces, [
    { id: 'pp', source: 'Label' },
    { id: 'metal', source: 'Shape' },
  ])
  assert.equal(details.pp.report, 'pp')
  assert.equal(interpret('05 PP 100% recyclable').claims.length, 1)
  const conflict = estimate(scissors, 'PP 05', {
    name: 'Unknown thing',
    parts: ['cap · hdpe 2'],
  })
  assert(conflict.warning)
  assert.deepEqual(
    conflict.pieces.map((p) => p.id),
    ['pp', 'hdpe', 'metal'],
  )
})
test('No named shape is required. Surface evidence and region agreement can indicate a mix.', () => {
  const unknown = scan({
    surfaces: [
      { id: 'plastic', score: 0.3 },
      { id: 'metal', score: 0.291 },
    ],
    regions: [
      [
        { id: 'plastic', score: 0.32 },
        { id: 'glass', score: 0.25 },
      ],
      [
        { id: 'metal', score: 0.33 },
        { id: 'plastic', score: 0.24 },
      ],
    ],
  })
  const result = estimate(unknown, '')
  assert(!result.name)
  assert.deepEqual(
    result.pieces.map((p) => p.id),
    ['plastic', 'metal'],
  )
  assert.match(advice(result, '', false).reason, /sorter/)
  assert.match(advice(result, '', false, true).action, /separately/)
  assert.deepEqual(estimate(blank, '').pieces, [])
  assert.deepEqual(
    estimate(
      scan({
        forms: [{ id: 'outside', score: 0.36 }],
        surfaces: [{ id: 'plastic', score: 0.33 }],
      }),
      '',
    ).pieces,
    [],
  )
  assert.deepEqual(
    estimate(scan({ surfaces: [{ id: 'glass', score: 0.254 }] }), '').pieces,
    [],
  )
})
test('Overlapping shape guesses keep shared materials while weak cues stay unresolved', () => {
  const possible = estimate(
    scan({
      forms: [
        { id: 'plug', score: 0.314 },
        { id: 'lock', score: 0.305 },
      ],
      surfaces: [{ id: 'electronics', score: 0.288 }],
    }),
    '',
  )
  assert.equal(possible.name, undefined)
  assert.deepEqual(
    possible.pieces.map((t) => t.id),
    ['metal'],
  )
  const mark = estimate(
    {
      ...scan({ forms: [{ id: 'stamp', score: 0.329 }] }),
      matches: [{ id: 'battery', score: 0.342 }],
    },
    '',
  )
  assert.equal(mark.name, 'Plastic base')
  assert.deepEqual(
    mark.pieces.map((p) => p.id),
    ['plastic'],
  )
  assert.equal(interpret('pet food').codes.length, 0)
  assert.equal(interpret('glass cleaner, plastic-free').codes.length, 0)
  assert.deepEqual(
    interpret('Iron 7 mg. Aluminum free. No plastic. PVC-free.').codes,
    [],
  )
  assert.equal(interpret('100% cotton').hint, undefined)
  assert.equal(interpret('ALU 41').hint, undefined)
  assert.deepEqual(
    estimate(blank, '', {
      name: 'Unlisted',
      parts: ['cap · pp 5', 'body · glass'],
    }).pieces.map((p) => p.id),
    ['pp', 'glass'],
  )
  const parts: Component[] = ['plastic', 'pp', 'metal', 'steel', 'pp']
  assert.deepEqual(
    consolidate(parts.map((id) => ({ id, source: 'Label' }))).map((p) => p.id),
    ['pp', 'steel'],
  )
})
test('Safety cues override ordinary recycling and disassembly, including with failed vision', () => {
  for (const [text, pattern] of [
    ['Plastic water bottle · FLAMMABLE', /hazard/],
    ['Body HDPE, battery inside', /battery/],
    ['Lithium battery vape', /hazardous/],
    ['Metal syringe', /sharps/],
    ['ALU 41 Aerosol', /puncture/],
    ['Plastic prescription medicine bottle', /medicine/],
    ['Power unit · USB C charger', /electronics/],
  ] as const) {
    const read = { ...blank, text }
    assert.equal(suggest(read), undefined)
    const result = advice(estimate(read, text), text, false, true)
    assert.match(result.action, pattern)
    assert(!result.separate)
  }
  const vape = estimate(blank, 'Vape')
  assert.match(advice(vape, 'vape', true).action, /electronics/)
})
