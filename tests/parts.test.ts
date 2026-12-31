import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ItemComparison } from '../public/src/Parts'
import { Select } from '../public/src/Select'
import { partRoutes } from '../public/src/partRoutes'
import { advice, scanPart } from '../public/src/advice'
import {
  families,
  type Component,
  type Estimate,
} from '../public/src/inference'
import { ids } from '../public/src/catalog'
import sources from '../public/data/sources.json'

const show = (id: (typeof ids)[number], fresh = false) =>
  renderToStaticMarkup(createElement(ItemComparison, { id, fresh }))

test('Dropdowns always use our searchable control, even inside dialogs', () => {
  for (const file of readdirSync('public/src', {
    recursive: true,
    encoding: 'utf8',
  })) {
    if (!/\.[jt]sx?$/.test(file)) continue
    const code = readFileSync('public/src/' + file, 'utf8')
    assert.doesNotMatch(
      code,
      /<\s*select\b|(?:createElement|jsx)\(\s*['"]select['"]/,
      file,
    )
  }
  const html = renderToStaticMarkup(
    createElement(Select, {
      label: 'Item type',
      options: [
        { id: '', label: 'Unlisted' },
        { id: 'a', label: 'A' },
      ],
      value: '',
      onChange: () => {},
      disabled: true,
    }),
  )
  assert.match(html, /aria-haspopup="dialog"/)
  assert.match(html, /aria-expanded="false"/)
  assert.match(html, /disabled=""/)
  assert.match(html, />Unlisted</)
  assert.doesNotMatch(html, /<select|<option|role="listbox"/)
})
test('Part verdicts have a source and identify the stream that rejects the part', () => {
  for (const [id, route] of Object.entries(partRoutes)) {
    assert(route.reason && route.label && route.refs.length, id)
    for (const src of route.refs)
      assert(sources[src][1].startsWith('https://'), src)
    if (route.label === 'Not recyclable') assert(route.scope, id)
  }
  const carton = show('carton')
  assert.equal(carton.match(/class="part-reject"/g)?.length, 2)
  assert.equal(show('carton', true).match(/class="part-reject"/g)?.length, 1)
  assert.doesNotMatch(show('carton', true), /aria-label="Aluminum"/)
  for (const id of [
    'cup',
    'envelope',
    'cereal',
    'box',
    'pod',
    'pizza',
    'yogurt',
    'brush',
    'razor',
    'mailer',
  ] as const) {
    assert.match(show(id), /class="part-reject"/, id)
  }
  for (const id of [
    'bottle',
    'glass',
    'earbuds',
    'battery',
    'phone',
    'jeans',
    'grounds',
    'tea',
  ] as const)
    assert.doesNotMatch(show(id), /class="part-reject"/, id)
})
test('Every item gives a verdict. Four missing measures stay in the evidence.', () => {
  for (const id of ids) {
    const html = show(id)
    assert.match(html, /class="finding-label"><strong>Verdict<\/strong>/, id)
    assert.doesNotMatch(html, />Unknown<\/b><\/span>/, id)
    if (html.includes('axes-unknown')) {
      assert.match(
        html,
        /<details><summary>.*?Basis and sources.*?class="axes-unknown".*?<\/details>/,
        id,
      )
      assert.doesNotMatch(html.split('<details>')[0], /axes-unknown/, id)
    }
  }
})
test('Unknown scan materials inherit the object’s handling, then recalculate when separated', () => {
  const pieces = (...ids: Component[]) =>
    ids.map((id) => ({ id, source: 'Photo' as const }))
  for (const [form, shape] of Object.entries(families)) {
    const estimate: Estimate = {
      form: form as Estimate['form'],
      pieces: pieces(...shape.parts),
    }
    for (const eu of [false, true])
      for (const apart of [false, true]) {
        const call = advice(estimate, '', eu, apart)
        for (const id of shape.parts) {
          const { report, route } = scanPart(id, call, eu, apart, estimate.form)
          assert.notEqual(!!report, !!route, form + ' ' + id)
          if (route) {
            assert(
              route.label &&
                route.reason &&
                route.refs.every((ref) => sources[ref]),
              form,
            )
            if (route.label === 'Not recyclable') assert(route.scope, form)
          }
        }
      }
  }
  const mix = { pieces: pieces('film', 'board') }
  const attached = advice(mix, '', false, false)
  const apart = advice(mix, '', false, true)
  assert.equal(
    scanPart('film', attached, false, false).route?.label,
    'Separate',
  )
  assert.equal(
    scanPart('film', apart, false, true).route?.label,
    'Not recyclable',
  )
  assert.equal(scanPart('board', apart, false, true).route?.label, 'Recycle')
  const battery = advice({ pieces: pieces('battery', 'pp') }, '', false)
  assert.equal(scanPart('pp', battery, false, false).route?.label, 'Take-back')
  const dangerous = advice(
    { pieces: pieces('alu', 'paper') },
    'Pressurized aerosol',
    false,
  )
  assert.equal(
    scanPart('paper', dangerous, false, true).route?.label,
    'Special handling',
  )
})
