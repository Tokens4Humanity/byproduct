import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, writeFile, readFile, rm } from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { plan, verifyAssets } from '../scripts/deploy'
import { checkRevision, uploadedVersion } from '../scripts/worker-release'

test('Production accepts the current main push or manual run only', () => {
  const head = 'a'.repeat(40)
  const env = {
    GITHUB_SHA: head,
    GITHUB_REPOSITORY: 'Tokens4Humanity/byproduct',
    GITHUB_REF: 'refs/heads/main',
    GITHUB_EVENT_NAME: 'push',
  }
  assert.equal(checkRevision(env, head), head)
  assert.equal(
    checkRevision({ ...env, GITHUB_EVENT_NAME: 'workflow_dispatch' }, head),
    head,
  )
  assert.throws(() => checkRevision(env, 'b'.repeat(40)))
  for (const change of [
    { GITHUB_REPOSITORY: 'another/byproduct' },
    { GITHUB_REF: 'refs/heads/preview' },
    { GITHUB_REF: 'refs/tags/main' },
    { GITHUB_EVENT_NAME: 'pull_request' },
    { GITHUB_EVENT_NAME: 'pull_request_target' },
    { GITHUB_SHA: undefined },
  ])
    assert.throws(() => checkRevision({ ...env, ...change }, head))
})

test('Activate only a single version uploaded to the byproduct Worker', () => {
  const id = '50b2a1e2-6543-4ee2-8e55-03ce73aecd50'
  const record = JSON.stringify({
    type: 'version-upload',
    worker_name: 'byproduct',
    version_id: id,
  })
  assert.equal(uploadedVersion('{}\n' + record + '\n'), id)
  for (const invalid of [
    '{}',
    record.replace('byproduct', 'another'),
    record.replace('version-upload', 'version-deploy'),
    record.replace(id, 'latest'),
    record + '\n' + record,
  ])
    assert.throws(() => uploadedVersion(invalid))
})

test('Publish assets before the new HTML and keep the prior chunks for open tabs', async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'byproduct-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  async function version(n: string) {
    const dir = path.join(root, n)
    await mkdir(path.join(dir, 'assets'), { recursive: true })
    await writeFile(path.join(dir, 'index.html'), n)
    await writeFile(path.join(dir, 'assets', n + '.js'), n)
    await writeFile(path.join(dir, n + '.html'), n)
    return dir
  }
  const b = await version('new')
  const first = await plan(b, path.join(root, 'none'), path.join(root, 'first'))
  assert(!first.stage)
  const a = await version('old')
  const { stage, publish, added } = await plan(b, a, path.join(root, 'release'))
  assert(stage)
  assert.deepEqual(added, ['new.js'])
  assert.equal(await readFile(path.join(stage, 'index.html'), 'utf8'), 'old')
  assert.equal(await readFile(path.join(publish, 'index.html'), 'utf8'), 'new')
  assert(!existsSync(path.join(publish, 'old.html')))
  assert(!existsSync(path.join(stage, 'new.html')))
  for (const dir of [stage, publish]) {
    assert(existsSync(path.join(dir, 'assets', 'old.js')))
    assert(existsSync(path.join(dir, 'assets', 'new.js')))
  }
  assert(!existsSync(path.join(b, 'assets', 'old.js')))
  await verifyAssets(stage, added, async () => new Response('new'))
  await verifyAssets(
    publish,
    ['index.html'],
    async (url, init) => {
      assert.equal(url, 'https://byproduct.io/')
      assert.equal(init?.redirect, 'error')
      return new Response('new')
    },
    '',
  )
  await assert.rejects(
    verifyAssets(stage, added, async () => new Response('stale')),
  )
  await assert.rejects(
    verifyAssets(
      stage,
      added,
      async () => new Response('new', { status: 404 }),
    ),
  )
})

test('Stage new illustration, photo and vision paths without replacing the old client or its data', async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'byproduct-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const [a, b] = ['a', 'b'].map((x) => path.join(root, x))
  for (const dir of [a, b]) {
    await mkdir(path.join(dir, 'assets'), { recursive: true })
    await writeFile(path.join(dir, 'assets/index.js'), 'same')
    await writeFile(path.join(dir, 'index.html'), dir)
    await writeFile(path.join(dir, 'labels.json'), dir)
  }
  for (const name of [
    'images/pod.webp',
    'watch/heap.webp',
    'product/scissors.jpg',
    'research/recycling.csv',
    'forms.json',
    'surfaces.json',
    'watch/not-a-photo.html',
    'research/private-notes.csv',
    'robots.txt',
  ]) {
    await mkdir(path.dirname(path.join(b, name)), { recursive: true })
    await writeFile(path.join(b, name), name)
  }
  const { stage, media } = await plan(b, a, path.join(root, 'scratch'))
  assert(stage)
  assert.deepEqual(media, [
    'forms.json',
    'images/pod.webp',
    'product/scissors.jpg',
    'research/recycling.csv',
    'surfaces.json',
    'watch/heap.webp',
  ])
  assert.equal(await readFile(path.join(stage, 'index.html'), 'utf8'), a)
  assert.equal(await readFile(path.join(stage, 'labels.json'), 'utf8'), a)
  assert(!existsSync(path.join(stage, 'watch/not-a-photo.html')))
  assert(!existsSync(path.join(stage, 'research/private-notes.csv')))
  assert(!existsSync(path.join(stage, 'robots.txt')))
  await verifyAssets(
    stage,
    media,
    async (input) => new Response(new URL(String(input)).pathname.slice(1)),
    '',
  )
})

test('New catalog pages are reachable at clean URLs before the index links them', async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'byproduct-'))
  t.after(() => rm(root, { force: true, recursive: true }))
  const old = path.join(root, 'prev'),
    next = path.join(root, 'next')
  for (const d of [old, next]) {
    await mkdir(path.join(d, 'assets'), { recursive: true })
    await mkdir(path.join(d, 'check'), { recursive: true })
    await writeFile(path.join(d, 'assets/index.js'), 'same')
    await writeFile(path.join(d, 'index.html'), d)
    await writeFile(path.join(d, 'check/yogurt.html'), d)
  }
  for (const name of ['items', 'check/tea', 'check/pump', '404', 'notes']) {
    await writeFile(path.join(next, name + '.html'), name)
  }
  const { stage, pages, publish } = await plan(
    next,
    old,
    path.join(root, 'tmp'),
  )
  assert(stage)
  assert.deepEqual(pages, ['check/pump.html', 'check/tea.html', 'items.html'])
  for (const f of ['index.html', 'check/yogurt.html']) {
    assert.equal(await readFile(path.join(stage, f), 'utf8'), old)
    assert.equal(await readFile(path.join(publish, f), 'utf8'), next)
  }
  for (const f of ['notes.html', '404.html'])
    assert(!existsSync(path.join(stage, f)))
  await verifyAssets(
    stage,
    pages,
    async (input) => new Response(new URL(String(input)).pathname.slice(1)),
    '',
  )
  await assert.rejects(
    verifyAssets(
      stage,
      pages,
      async () => new Response('missing', { status: 404 }),
      '',
    ),
    /check\/pump/,
  )
})
