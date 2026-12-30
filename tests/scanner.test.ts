import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import worker from '../public/worker'
import { ScanQuota, dailyCalls } from '../public/scan-api'
import { payload, primary, backup, parseReading } from '../public/gemini'
import { scanJpeg, uploadLimit, type Reading } from '../public/src/reading'
import { automaticVerdict, customResult } from '../public/src/Check'
import { interpret, suggest, type Scan } from '../public/src/recognition'
import { estimate, scanParts } from '../public/src/inference'
import { advice } from '../public/src/advice'
import { ids } from '../public/src/catalog'

const carton: Reading = {
  item: 'carton',
  name: 'Organic oat drink 1L',
  label: 'Oat drink\nTetra Pak',
  profile: 'brick',
  materials: [],
  form: 'none',
  cap: true,
}
const photo = (update: Partial<Reading> = {}): Scan => {
  const reading = { ...carton, ...update }
  return {
    reading,
    text: reading.label,
    preview: '',
    matches: [],
    code: '',
    dark: false,
    failures: [],
  }
}
test('One shot to a verdict. The image identifies a pack, local rules supply layers and process.', () => {
  const result = automaticVerdict(photo())
  assert.equal(result.id, 'carton')
  assert.equal(customResult(result), false)
  assert.deepEqual(scanParts('carton', carton.label, carton), [
    'board',
    'plastic',
    'alu',
  ])
  assert.deepEqual(scanParts('carton', '', { ...carton, profile: 'gable' }), [
    'board',
    'plastic',
    'alu',
  ])
  assert.deepEqual(scanParts('carton', 'Keep refrigerated', carton), [
    'board',
    'plastic',
  ])
  assert.deepEqual(scanParts('carton', 'C/PAP 81', carton), [
    'board',
    'plastic',
  ])
  assert.deepEqual(scanParts('carton', 'C/PAP 84', carton), [
    'board',
    'plastic',
    'alu',
  ])
  assert.deepEqual(
    scanParts('carton', '', { ...carton, profile: 'gable', name: 'Milk' }),
    ['board', 'plastic'],
  )
  assert.equal(suggest(photo({ item: 'cereal' })), 'carton')
  assert.equal(
    suggest(photo({ item: 'yogurt', label: '41 ALU', profile: 'seal' })),
    'lid',
  )
  const base = photo({ item: 'yogurt', label: '05 PP', profile: 'base' })
  assert.equal(automaticVerdict(base).id, 'custom')
  assert.deepEqual(
    estimate(base, base.text).pieces.map((p) => p.id),
    ['pp'],
  )
  const wrong = photo({ item: 'bottle', label: '02 HDPE', profile: 'standard' })
  assert.ok(customResult(automaticVerdict(wrong)))
  for (const id of ids) {
    const parts = scanParts(id, '')
    assert(parts.length, id)
    assert.equal(new Set(parts).size, parts.length, id)
  }
})
test('Kitchen rolls, seals, trays and food wrap keep their own verdicts', () => {
  for (const [text, id] of [
    ['Reynolds Wrap aluminum foil', 'foil'],
    ['aluminium foil pan', 'foilpan'],
    ['aluminum foil lid', 'lid'],
    ['plastic wrap', 'cling'],
    ['plastic foil', 'cling'],
    ['Saran Wrap', 'cling'],
    ['folia spożywcza', 'cling'],
    ['サランラップ', 'cling'],
    ['aluminum can', 'can'],
    ['snack bag with aluminium foil', 'pouch'],
  ] as const) {
    assert.equal(interpret(text).hint, id, text)
    const result = automaticVerdict(
      photo({ item: id, label: text, profile: 'standard', name: text }),
    )
    assert.equal(result.id, id)
    assert.equal(customResult(result), false)
  }
  assert.deepEqual(scanParts('foil', ''), ['alu'])
  assert.deepEqual(scanParts('cling', ''), ['film'])
  assert.deepEqual(scanParts('cling', 'US Saran Cling Plus'), ['ldpe'])
  assert.deepEqual(scanParts('cling', 'Asahi Kasei Saran Wrap'), ['pvdc'])
  assert.deepEqual(scanParts('cling', '旭化成 サランラップ'), ['pvdc'])
  assert.deepEqual(scanParts('cling', 'plastic wrap PVC'), ['pvc'])
  assert.deepEqual(scanParts('cling', 'PVDC-free LDPE'), ['ldpe'])
  assert.deepEqual(
    scanParts('cling', 'LDPE', { ...carton, name: 'Asahi Wrap' }),
    ['ldpe'],
  )
  const result = automaticVerdict(
    photo({ item: 'cling', label: 'PVC cling film', profile: 'standard' }),
  )
  assert.equal(customResult(result), false)
  result.review.pieces = [{ id: 'pvdc', source: 'You' }]
  assert.equal(customResult(result), false)
  result.review.pieces = [{ id: 'glass', source: 'You' }]
  assert.equal(customResult(result), true)
})
test('Special handling and unlisted items skip the catalog without asking for confirmation', () => {
  const scan = photo({
    item: 'other',
    name: 'Kitchen scissors',
    label: '',
    materials: ['metal', 'plastic'],
    profile: 'standard',
    form: 'scissors',
  })
  assert.equal(automaticVerdict(scan).id, 'custom')
  const result = estimate(scan, '')
  assert.deepEqual(
    result.pieces.map((p) => p.id),
    ['metal', 'plastic'],
  )
  assert.match(advice(result, '', false).action, /blades/)
  for (const [form, pattern] of [
    ['aerosol', /puncture/],
    ['sharps', /sharps/],
    ['vape', /hazardous/],
  ] as const) {
    const danger = photo({ form, item: 'can', label: '' })
    assert.equal(automaticVerdict(danger).id, 'custom')
    const call = advice(
      { ...estimate(danger, ''), pieces: [] },
      '',
      false,
      true,
    )
    assert.match(call.action, pattern)
  }
  assert.equal(
    automaticVerdict(
      photo({ label: 'Contents under pressure', item: 'bottle' }),
    ).id,
    'custom',
  )
})
test('Only bounded readings are usable. The model cannot set advice, rates, links or barcodes.', () => {
  assert.deepEqual(
    parseReading({
      ...carton,
      barcode: '1234',
      advice: 'Trash',
      rate: 97,
      url: 'https://invalid',
    }),
    carton,
  )
  for (const malformed of [
    undefined,
    {},
    null,
    { ...carton, name: 5 },
    { ...carton, label: 'A'.repeat(241) },
    { ...carton, materials: ['invisible'] },
    { ...carton, profile: 'bad' },
    { ...carton, form: '__proto__' },
    { ...carton, item: 'toString' },
  ])
    assert.equal(parseReading(malformed), undefined)
  assert.deepEqual(parseReading({ ...carton, item: 'unclear' }), {
    item: 'unclear',
    name: '',
    label: '',
    form: 'none',
    materials: [],
    cap: false,
    profile: 'standard',
  })
  const body = payload(primary, 'short')
  assert.equal(body.provider.data_collection, 'deny')
  assert(body.provider.zdr && body.response_format.json_schema.strict)
  assert.equal(body.max_tokens, 520)
})
test('The global daily allowance is atomic and keeps one anonymous row', async () => {
  const db = new DatabaseSync(':memory:')
  const quota = new ScanQuota({
    storage: {
      sql: { exec: (query, ...values) => db.prepare(query).all(...values) },
    },
  })
  const results = await Promise.all(
    Array.from({ length: dailyCalls + 4 }, () => quota.fetch()),
  )
  assert.equal(results.filter((r) => r.status === 204).length, dailyCalls)
  assert.equal(results.filter((r) => r.status === 429).length, 4)
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM budget').get()?.n, 1)
  db.exec("UPDATE budget SET day='1999-12-31'")
  assert.equal((await quota.fetch()).status, 204)
  assert.equal(db.prepare('SELECT used FROM budget').get()?.used, 1)
  db.close()
})
const origin = 'https://byproduct.io'
const bytes = readFileSync('public/static/product/front.jpg')
test('Strip canvas EXIF, Photoshop and comment markers before upload and reject them at the Worker', () => {
  const clean = new Uint8Array(bytes)
  const tagged = new Uint8Array(
    Buffer.concat([
      bytes.subarray(0, 2),
      ...[0xe1, 0xed, 0xfe].map((tag) =>
        Buffer.from([255, tag, 0, 6, 69, 120, 105, 102]),
      ),
      bytes.subarray(2),
    ]),
  )
  assert.equal(scanJpeg(tagged), undefined)
  assert.deepEqual(scanJpeg(tagged, true), clean)
  assert.equal(scanJpeg(clean, true), clean)
  tagged[4] = 255
  tagged[5] = 255
  assert.equal(scanJpeg(tagged, true), undefined)
})
function req(headers: Record<string, string> = {}, body = bytes) {
  return new Request(origin + '/api/scan', {
    method: 'POST',
    headers: {
      Origin: origin,
      'Content-Type': 'image/jpeg',
      'X-Byproduct-Scan': '1',
      'Content-Length': String(body.length),
      ...headers,
    },
    body: new Uint8Array(body),
  })
}
function setup() {
  let reservations = 0
  const env = {
    ASSETS: { fetch: async () => new Response('no') },
    OPENROUTER_API_KEY: 'test-placeholder',
    SCAN_LIMIT: { limit: async () => ({ success: true }) },
    SCAN_QUOTA: {
      getByName: () => ({
        fetch: async () => {
          reservations++
          return new Response(null, { status: 204 })
        },
      }),
    },
  }
  return { env, count: () => reservations }
}
test('Invalid photos, cross-site calls, throttled clients and missing secrets never reach Google', async (t) => {
  const net = t.mock.method(globalThis, 'fetch', async () => {
    throw Error('Unexpected')
  })
  const { env, count } = setup()
  const check = async (request: Request, status: number) => {
    const response = await worker.fetch(request, env)
    assert.equal(response.status, status)
    assert.match(response.headers.get('cache-control') || '', /no-store/)
  }
  await check(new Request(origin + '/api/scan'), 405)
  await check(req({ Origin: 'https://other.invalid' }), 403)
  await check(req({ 'Content-Type': 'application/json' }), 415)
  await check(req({ 'Content-Length': String(uploadLimit + 1) }), 413)
  await check(req({}, Buffer.from('bad')), 400)
  await check(
    req(
      {},
      Buffer.concat([
        Buffer.from([255, 216, 255, 225, 0, 2]),
        bytes.subarray(2),
      ]),
    ),
    400,
  )
  await check(req({ 'Content-Length': '2' }), 400)
  env.SCAN_LIMIT.limit = async () => ({ success: false })
  await check(req(), 429)
  env.OPENROUTER_API_KEY = ''
  await check(req(), 503)
  assert.equal(count(), 0)
  assert.equal(net.mock.callCount(), 0)
})
test('The endpoint uses the server key, validates a structured answer and bounds retries', async (t) => {
  const { env, count } = setup()
  const seen: string[] = []
  const net = t.mock.method(
    globalThis,
    'fetch',
    async (url: string, opts: RequestInit) => {
      assert.equal(url, 'https://openrouter.ai/api/v1/chat/completions')
      assert.equal(
        new Headers(opts.headers).get('authorization'),
        'Bearer test-placeholder',
      )
      const body = JSON.parse(String(opts.body))
      assert.equal(
        body.messages[1].content[1].image_url.url,
        'data:image/jpeg;base64,' + bytes.toString('base64'),
      )
      seen.push(body.model)
      return Response.json({
        choices: [
          {
            finish_reason: 'stop',
            message: {
              content: JSON.stringify(
                seen.length === 1 ? { item: 'invalid' } : carton,
              ),
            },
          },
        ],
        secret: 'ignored',
      })
    },
  )
  const response = await worker.fetch(req(), env)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { model: backup, reading: carton })
  assert.match(response.headers.get('cache-control') || '', /no-store/)
  assert.deepEqual(seen, [primary, backup])
  assert.equal(count(), 2)
  net.mock.mockImplementation(
    async () => new Response('private response body', { status: 401 }),
  )
  const failed = await worker.fetch(req(), env)
  assert.equal(failed.status, 503)
  assert(!JSON.stringify(await failed.json()).includes('private'))
  assert.equal(count(), 3)
  net.mock.mockImplementation(async () => {
    throw Error('connection failed')
  })
  assert.equal((await worker.fetch(req(), env)).status, 502)
  assert.equal(count(), 5)
})
