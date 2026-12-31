import { appendFile, readdir } from 'node:fs/promises'
import { setTimeout as delay } from 'node:timers/promises'
import { routes, SITE } from '../public/src/routes'
import { verifyAssets } from './deploy'

// Probe the public domain without a photo, a product lookup or a paid scan.
const checks = [
  ['/api/product/invalid', 400],
  ['/api/scan', 405],
  ['/wrangler.jsonc', 404],
  ['/research/README.md', 404],
] as const
const pages = Object.keys(routes).map((route) =>
  route === '/' ? 'index.html' : route.slice(1) + '.html',
)
const assets = await readdir('dist/assets')
const files = [
  ...pages,
  ...assets.map((file) => 'assets/' + file),
  'sitemap.xml',
  'robots.txt',
  'research/recycling.csv',
]

async function check() {
  for (let i = 0; i < files.length; i += 5)
    await Promise.all(
      files
        .slice(i, i + 5)
        .map((file) => verifyAssets('dist', [file], fetch, '')),
    )
  for (const [url, expected] of checks) {
    const response = await fetch(SITE + url, {
      cache: 'no-store',
      redirect: 'manual',
      signal: AbortSignal.timeout(15000),
    })
    await response.body?.cancel()
    if (response.status !== expected)
      throw new Error(
        url + ' returned ' + response.status + ', expected ' + expected,
      )
  }
}

for (let retry = 0; ; retry++) {
  try {
    await check()
    break
  } catch (error) {
    if (retry === 5) throw error
    console.warn('Waiting for Cloudflare to propagate the release.', error)
    await delay(10000)
  }
}
const result =
  'Verified ' +
  pages.length +
  ' pages, ' +
  assets.length +
  ' bundled assets, sitemap, robots, CSV, API routes and private paths on [byproduct.io](' +
  SITE +
  '/).'
console.log(result)
if (process.env.GITHUB_STEP_SUMMARY)
  await appendFile(process.env.GITHUB_STEP_SUMMARY, result + '\n')
