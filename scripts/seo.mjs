import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFile, readdir, stat } from 'node:fs/promises'
import path from 'node:path'

const domain = 'https://byproduct.io'
const read = (p) => readFile('dist/' + p, 'utf8')
const sitemap = await read('sitemap.xml')
const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
const previous = (await readFile('docs/routes.txt', 'utf8')).trim().split('\n')
const added = paths.filter((url) => !previous.includes(url))
const removed = previous.filter((url) => !paths.includes(url))
console.log(
  paths.length,
  'canonical URLs.',
  added.length,
  'added,',
  removed.length,
  'removed since the checked list.',
)
if (added.length || removed.length) console.log({ added, removed })
assert.deepEqual(
  [...paths].sort(),
  [...previous].sort(),
  'Review any additions and removals, then update docs/routes.txt.',
)
assert.equal(new Set(paths).size, paths.length)
assert.match(
  await read('robots.txt'),
  /^Sitemap: https:\/\/byproduct\.io\/sitemap\.xml$/m,
)
assert.match(await read('404.html'), /<meta name="robots" content="noindex"/)
const titles = new Set(),
  descriptions = new Set(),
  links = new Map(),
  outputs = new Set(['404.html'])
const tags = (html, re) => Array.from(html.matchAll(re), (m) => m[1])
for (const url of paths) {
  const u = new URL(url)
  assert.equal(u.origin, domain)
  assert(
    !u.search && !u.hash && (u.pathname === '/' || !u.pathname.endsWith('/')),
  )
  const file = (u.pathname === '/' ? 'index' : u.pathname.slice(1)) + '.html'
  const page = await read(file)
  outputs.add(file)
  assert.deepEqual(
    tags(page, /<link rel="canonical" href="([^"]+)"/g),
    [url],
    url,
  )
  assert.equal(tags(page, /<h1\b([^>]*)>/g).length, 1, url)
  assert.doesNotMatch(page, /<select\b/i, 'Use the shared Select on ' + url)
  assert(!page.includes('noindex') && !page.includes('<!--app-->'), url)
  for (const [pattern, set] of [
    [/<title>(.*?)<\/title>/g, titles],
    [/<meta name="description" content="(.*?)"/g, descriptions],
  ]) {
    const found = tags(page, pattern)
    assert.equal(found.length, 1, url)
    assert(
      found[0] && !set.has(found[0]),
      'Empty or repeated metadata at ' + url,
    )
    set.add(found[0])
  }
  const internal = tags(page, /<a [^>]*?href="(\/[^"]*)"/g)
    .map((v) => new URL(v, domain).pathname)
    .filter((p) => {
      if (!/^\/(?:images|research|product)\//.test(p)) return true
      assert(
        existsSync('dist' + p),
        'Missing linked file ' + p + ' from ' + url,
      )
      return false
    })
  links.set(u.pathname, internal)
  const assets = tags(
    page,
    /(?:src|href)="(\/(?:assets|images|watch|product)\/[^"]+|\/logo\.svg|\/tokens\.webp)"/g,
  )
  const og = tags(page, /property="og:image" content="(.*?)"/g)
  assert(og.length === 1 && og[0].startsWith(domain + '/'), url)
  for (const location of [...assets, new URL(og[0]).pathname]) {
    assert(
      existsSync('dist' + location),
      'Missing ' + location + ' from ' + url,
    )
  }
}
const seen = new Set(['/'])
for (const page of seen) {
  assert(links.has(page), 'Invalid internal URL ' + page)
  for (const target of links.get(page)) seen.add(target)
}
for (const page of links.keys())
  assert(seen.has(page), 'No internal link for ' + page)
for (const name of await readdir('dist', { recursive: true })) {
  if (name.endsWith('.html'))
    assert(outputs.has(name), 'Unexpected HTML ' + name)
  assert(
    (await stat(path.join('dist', name))).size <= 25 * 1024 * 1024,
    'Oversize Worker asset ' + name,
  )
}
console.log(
  'Verified metadata, canonical URLs, discovery from /, images, worker asset sizes, sitemap and 404.',
)
