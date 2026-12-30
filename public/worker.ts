import { validCode } from './src/recognition.ts'
import { scanRequest, type ScanEnv } from './scan-api'
export { ScanQuota } from './scan-api'
type Env = ScanEnv & { ASSETS: { fetch: (req: Request) => Promise<Response> } }
const clean = (value: unknown) =>
  typeof value === 'string' ? value.trim().slice(0, 160) : ''
export async function product(code: string) {
  if (!validCode(code))
    return Response.json({ error: 'Invalid product code' }, { status: 400 })
  const url =
    'https://world.openfoodfacts.org/api/v2/product/' +
    code +
    '.json?fields=code,product_name,product_name_en,brands,packagings'
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Byproduct/1.0 (https://github.com/Tokens4Humanity/byproduct)',
      },
      signal: AbortSignal.timeout(7000),
    })
    if (res.status === 404)
      return Response.json({ error: 'Product not found' }, { status: 404 })
    if (!res.ok) throw Error('Lookup unavailable')
    const obj = (await res.json()) as {
      status: number
      product?: Record<string, unknown>
    }
    const p = obj.product
    if (!p || obj.status !== 1)
      return Response.json({ error: 'Missing product' }, { status: 404 })
    const parts = Array.isArray(p.packagings)
      ? p.packagings
          .slice(0, 12)
          .map((v) =>
            [clean(v?.shape), clean(v?.material)]
              .filter(Boolean)
              .join(' · ')
              .replace(/\b[a-z]{2}:/g, '')
              .replace(/-/g, ' '),
          )
          .filter(Boolean)
      : []
    return Response.json(
      {
        name: [
          clean(p.brands),
          clean(p.product_name_en) || clean(p.product_name),
        ]
          .filter(Boolean)
          .join(' '),
        parts,
        description: 'Community data. Check the marks on your packaging.',
      },
      { headers: { 'Cache-Control': 'public, max-age=86400' } },
    )
  } catch {
    return Response.json(
      { error: 'Product database unavailable' },
      { status: 503 },
    )
  }
}
export default {
  async fetch(req: Request, env: Env) {
    const url = new URL(req.url)
    if (url.hostname === 'www.byproduct.io') {
      url.hostname = 'byproduct.io'
      return Response.redirect(url.href, 301)
    }
    if (url.pathname === '/api/scan') return scanRequest(req, env)
    if (req.method !== 'GET' && req.method !== 'HEAD')
      return new Response(null, { status: 405 })
    if (url.pathname.startsWith('/api/product/')) {
      const result = await product(url.pathname.slice('/api/product/'.length))
      return req.method === 'HEAD'
        ? new Response(null, { status: result.status, headers: result.headers })
        : result
    }
    if (url.pathname.startsWith('/api/'))
      return new Response(null, { status: 404 })
    return env.ASSETS.fetch(req)
  },
}
