import { copyFile, readFile, mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { renderToString } from 'react-dom/server'
import App from '../public/src/App'
import { routes, SITE } from '../public/src/routes'
const html = await readFile('dist/index.html', 'utf-8')
// The home photo, tapered label and pointer are separate web layers.
// Social previews need to show the assembled design.
await copyFile('docs/byproduct.png', 'dist/share.png')
await copyFile('docs/landfills.png', 'dist/watch/overview.png')
const esc = (x: string) =>
  x.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
for (const [url, [title, desc]] of Object.entries({
  ...routes,
  '/404': [
    'Page not found · byproduct',
    'Return to the byproduct item checker.',
  ],
})) {
  const picture = url.startsWith('/check/')
    ? '/images/' + url.slice(7) + '.webp'
    : url === '/landfills'
      ? '/watch/overview.png'
      : url.startsWith('/materials')
        ? '/images/bottle.webp'
        : '/share.png'
  const route = 'dist' + (url === '/' ? '/index' : url) + '.html'
  const page = html
    .replace(/<title>.*?<\/title>/, '<title>' + esc(title) + '</title>')
    .replace(
      '<!--metadata-->',
      (url === '/404'
        ? '<meta name="robots" content="noindex"/>'
        : '<link rel="canonical" href="' + SITE + url + '"/>') +
        '<meta name="description" content="' +
        esc(desc) +
        '"/><meta property="og:title" content="' +
        esc(title) +
        '"/><meta property="og:description" content="' +
        esc(desc) +
        '"/><meta property="og:image" content="' +
        SITE +
        picture +
        '"/><meta property="og:image:alt" content="' +
        esc(
          picture === '/share.png'
            ? 'byproduct. Don’t lick the lid. An open yogurt cup and foil seal.'
            : picture === '/watch/overview.png'
              ? 'An accumulating trash pile and a 3D globe of estimated municipal waste generation.'
              : title,
        ) +
        '"/>',
    )
    .replace('<!--app-->', () => renderToString(<App path={url} />))
  await mkdir(path.dirname(route), { recursive: true })
  await writeFile(route, page)
}
await writeFile(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    Object.keys(routes)
      .map((u) => '<url><loc>' + SITE + u + '</loc></url>')
      .join('\n') +
    '\n</urlset>\n',
)
await writeFile(
  'dist/robots.txt',
  'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ' +
    SITE +
    '/sitemap.xml\n',
)
