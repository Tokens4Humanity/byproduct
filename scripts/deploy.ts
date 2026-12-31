import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import {
  cp,
  copyFile,
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rename,
  rm,
} from 'node:fs/promises'
import path from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'
import { routes, SITE } from '../public/src/routes'
import { publishVersion } from './worker-release'

// Keep a single generation of fingerprinted chunks for tabs opened before
// publication. Do not copy previous documents into the final release.
export async function plan(next: string, previous: string, scratch: string) {
  const hasPrevious = existsSync(path.join(previous, 'index.html'))
  const assets = path.join(next, 'assets')
  const former = path.join(previous, 'assets')
  const added = (await readdir(assets)).filter(
    (name) => !existsSync(path.join(former, name)),
  )
  // A new index can reach an edge before its linked pages. Stage only new
  // canonical destinations. Never replace a live page or promote arbitrary
  // build artifacts such as a 404 document into the public route list.
  const pages: string[] = []
  const media: string[] = []
  if (hasPrevious) {
    for (const route of Object.keys(routes)) {
      if (route === '/') continue
      const file = route.slice(1) + '.html'
      if (
        existsSync(path.join(next, file)) &&
        !existsSync(path.join(previous, file))
      )
        pages.push(file)
    }
    pages.sort()
    for (const entry of await readdir(next, {
      recursive: true,
      withFileTypes: true,
    })) {
      if (!entry.isFile()) continue
      const name = path
        .relative(next, path.join(entry.parentPath, entry.name))
        .split(path.sep)
        .join('/')
      if (
        !/^(?:(?:images|watch|product)\/.+\.(?:png|webp|jpg)|(?:labels|forms|surfaces)\.json|research\/recycling\.csv)$/.test(
          name,
        )
      )
        continue
      if (!existsSync(path.join(previous, name))) media.push(name)
    }
    media.sort()
  }
  const publish = path.join(scratch, 'publish')
  await cp(next, publish, { recursive: true })
  if (hasPrevious)
    await cp(former, path.join(publish, 'assets'), {
      recursive: true,
      force: false,
    })
  if (!hasPrevious || (!added.length && !media.length && !pages.length))
    return { publish, added, media, pages }
  // The previous home page and navigation keep the old client until all
  // new destinations and their dependencies are reachable.
  const stage = path.join(scratch, 'stage')
  await cp(previous, stage, { recursive: true })
  await cp(assets, path.join(stage, 'assets'), {
    recursive: true,
    force: false,
  })
  for (const name of [...media, ...pages]) {
    const target = path.join(stage, name)
    await mkdir(path.dirname(target), { recursive: true })
    await copyFile(path.join(next, name), target)
  }
  return { stage, publish, added, media, pages }
}

export async function verifyAssets(
  dir: string,
  files: string[],
  get = fetch,
  prefix = 'assets/',
) {
  for (const name of files) {
    const url = prefix
      ? prefix + name
      : name === 'index.html'
        ? ''
        : name.replace(/\.html$/, '')
    const res = await get(SITE + '/' + url, {
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(20000),
    })
    if (
      !res.ok ||
      !(await readFile(path.join(dir, prefix, name))).equals(
        new Uint8Array(await res.arrayBuffer()),
      )
    )
      throw new Error('Public asset unavailable or mismatched: ' + name)
  }
}

async function deploy() {
  const dry = process.argv.includes('--dry-run')
  function push(dir: string) {
    if (process.argv.includes('--ci')) return publishVersion(dir, dry)
    execFileSync(
      process.execPath,
      [
        'node_modules/wrangler/bin/wrangler.js',
        'deploy',
        '--assets',
        dir,
        ...(dry ? ['--dry-run'] : []),
      ],
      { stdio: 'inherit' },
    )
  }
  const previous = '.cache/published'
  await mkdir('.cache', { recursive: true })
  const scratch = await mkdtemp('.cache/deploy-')
  try {
    const { stage, publish, added, media, pages } = await plan(
      'dist',
      previous,
      scratch,
    )
    if (stage) {
      // Never restore an unrelated or stale local release in a staging step.
      // Compare the actual live page with the last published entry point.
      const current = dry || (await matchesRelease(previous))
      if (current) {
        console.log('Preparing new files while the current pages remain live.')
        push(stage)
        if (!dry) {
          // A single immediate 200 can precede a temporary 404 during rollout.
          await delay(45000)
          for (let retry = 0; ; retry++) {
            try {
              await verifyAssets(stage, added)
              await verifyAssets(stage, media, fetch, '')
              await verifyAssets(stage, pages, fetch, '')
              break
            } catch (err) {
              if (retry === 5) throw err
              await delay(5000)
            }
          }
        }
      } else
        console.log(
          'Local snapshot differs from the live release. Skipping staging.',
        )
    }
    console.log('Publishing the checked pages.')
    push(publish)
    if (!dry) {
      const snapshot = path.join(scratch, 'snapshot')
      await cp('dist', snapshot, { recursive: true })
      if (existsSync(previous))
        await rename(previous, path.join(scratch, 'old'))
      await rename(snapshot, previous)
    }
  } finally {
    await rm(scratch, { force: true, recursive: true })
  }
}

async function matchesRelease(dir: string) {
  const ref = (html: string) =>
    html.match(/src="(\/assets\/index-[^"]+\.js)"/)?.[1]
  const last = ref(await readFile(path.join(dir, 'index.html'), 'utf8'))
  try {
    const live = await fetch(SITE, {
      cache: 'no-store',
      signal: AbortSignal.timeout(12000),
    })
    return Boolean(live.ok && last && last === ref(await live.text()))
  } catch {
    return false
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await deploy()
