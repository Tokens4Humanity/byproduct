import test from 'node:test'
import assert from 'node:assert/strict'
import {
  checkBody,
  interpret,
  suggest,
  validCode,
  rank,
  type Scan,
} from '../public/src/recognition'
import { ids } from '../public/src/catalog'
import worker, { product } from '../public/worker'
import labels from '../public/static/labels.json'
import prompts from '../research/vision/prompts.json'

const blank: Scan = {
  preview: '',
  matches: [],
  text: '',
  code: '',
  dark: false,
  failures: [],
}
test('An unreadable item stays unclassified. Neither a dark region nor a close tie proves a polymer.', () => {
  assert.equal(suggest(blank), undefined)
  assert.equal(
    suggest({ ...blank, dark: true, matches: [{ id: 'other', score: 0.4 }] }),
    undefined,
  )
  assert.equal(
    suggest({
      ...blank,
      matches: [
        { id: 'bottle', score: 0.29 },
        { id: 'jug', score: 0.289 },
      ],
    }),
    undefined,
  )
  assert.equal(
    suggest({
      ...blank,
      matches: [
        { id: 'bottle', score: 0.302 },
        { id: 'jug', score: 0.24 },
      ],
    }),
    'bottle',
  )
  assert.equal(suggest({ ...blank, text: 'KartON po mleku' }), 'carton')
  assert.equal(suggest({ ...blank, code: '4019300170005' }), 'yogurt')
})
test('Every item has CLIP vectors and a working cosine match', () => {
  assert.deepEqual(Object.keys(labels).sort(), [...ids, 'other'].sort())
  for (const id of [...ids, 'other' as const]) {
    assert.equal(labels[id].length, prompts[id].length)
    for (const z of labels[id]) {
      assert.equal(z.length, 512)
      assert(Math.abs(Math.hypot(...z) - 32767) < 2)
    }
    assert.equal(rank(new Float32Array(labels[id][0]), labels)[0].id, id)
  }
  assert.deepEqual(rank(new Float32Array(512), labels), [])
})
test('Marketing, materials and misleading package cues are distinct', () => {
  const hit = interpret(
    'TETRA PAK C/PAP 84 PE-LD 100% recyclable CHECK LOCALLY Net-zero REMOVE SLEEVE',
  )
  assert.equal(hit.hint, 'carton')
  assert(hit.layers && hit.sleeve)
  assert(hit.materials.includes('LDPE · 04'))
  assert.equal(hit.claims.length, 3)
  assert.equal(interpret('NOT RECYCLABLE').claims.length, 1)
  assert.equal(interpret('NOT RECYCLABLE').claims[0].label, 'Do not recycle')
  assert.equal(interpret('05 PP ALU 41 Jogurt').hint, 'yogurt')
  assert.equal(checkBody('yogurt', 'PS 06')?.expected, 'PP')
  assert(checkBody('bottle', 'HDPE 02'))
  assert(checkBody('bottle', 'PET body. PP cap.'))
  assert.equal(checkBody('yogurt', 'PP 05 ALU 41'), undefined)
  assert.equal(checkBody('bottle', 'PET 01'), undefined)
  assert.equal(checkBody('carton', 'C/PAP 84 LDPE'), undefined)
})
const code = '4019300170005'
const env = { ASSETS: { fetch: async () => new Response('Static') } }
const request = (path: string, method = 'GET') =>
  worker.fetch(new Request('https://byproduct.io' + path, { method }), env)
test('Only digits with a valid GTIN checksum can trigger the optional product request', async () => {
  for (const s of ['96385074', '036000291452', '00036000291452', code])
    assert(validCode(s), s)
  for (const s of [
    '',
    '00000000',
    '4019300170004',
    '123',
    ' x',
    '4019300170005x',
    '4019300170005/',
    'é',
  ])
    assert(!validCode(s))
  assert.equal((await request('/api/product/x')).status, 400)
  assert.equal((await request('/api/product/' + code, 'POST')).status, 405)
  assert.equal((await request('/api/unknown')).status, 404)
  assert.equal(await (await request('/check/yogurt')).text(), 'Static')
})
test('The Worker returns bounded product and package fields. Missing records and upstream failure stay distinct.', async (t) => {
  const mock = t.mock.method(
    globalThis,
    'fetch',
    async (input: URL | string, options: RequestInit) => {
      assert.equal(new URL(input).hostname, 'world.openfoodfacts.org')
      assert.equal(new URL(input).pathname, '/api/v2/product/' + code + '.json')
      assert.equal(options.body, undefined)
      return Response.json({
        status: 1,
        product: {
          product_name: 'Skyr',
          brands: 'Test',
          packagings: [{ shape: 'en:pot', material: 'en:pp-5' }, null],
          private: 'omit',
        },
      })
    },
  )
  const res = await request('/api/product/' + code + '?photo=discard')
  assert.equal(res.status, 200)
  const body = (await res.json()) as { name: string; parts: string[] }
  assert.equal(body.name, 'Test Skyr')
  assert.deepEqual(body.parts, ['pot · pp 5'])
  assert(!('private' in body))
  assert.equal(await (await request('/api/product/' + code, 'HEAD')).text(), '')
  mock.mock.mockImplementation(async () => new Response('', { status: 404 }))
  assert.equal((await product(code)).status, 404)
  mock.mock.mockImplementation(async () => new Response('', { status: 429 }))
  assert.equal((await product(code)).status, 503)
  mock.mock.mockImplementation(async () => {
    throw new Error('offline')
  })
  assert.equal((await product(code)).status, 503)
})
