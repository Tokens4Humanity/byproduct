import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, writeFile, readFile, rm } from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { plan, verifyAssets } from '../scripts/deploy'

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
    'forms.json',
    'surfaces.json',
    'watch/not-a-photo.html',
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
    'surfaces.json',
    'watch/heap.webp',
  ])
  assert.equal(await readFile(path.join(stage, 'index.html'), 'utf8'), a)
  assert.equal(await readFile(path.join(stage, 'labels.json'), 'utf8'), a)
  assert(!existsSync(path.join(stage, 'watch/not-a-photo.html')))
  assert(!existsSync(path.join(stage, 'robots.txt')))
  await verifyAssets(
    stage,
    media,
    async (input) => new Response(new URL(String(input)).pathname.slice(1)),
    '',
  )
})
