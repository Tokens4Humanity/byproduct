import { primary, backup, payload, parseReading } from './gemini'
import { scanJpeg, uploadLimit } from './src/reading'

type Sql = {
  exec(query: string, ...values: (string | number)[]): Iterable<unknown>
}
export type ScanEnv = {
  OPENROUTER_API_KEY?: string
  SCAN_LIMIT?: { limit(input: { key: string }): Promise<{ success: boolean }> }
  SCAN_QUOTA?: {
    getByName(name: string): { fetch(url: string): Promise<Response> }
  }
}

// One aggregate row for the whole deployment. Never send the counter a photo,
// an IP address or any other data about a person. Charge each attempted call,
// including a backup model, before it can spend credits.
export const dailyCalls = 1000
export class ScanQuota {
  private readonly sql: Sql
  constructor(state: { storage: { sql: Sql } }) {
    this.sql = state.storage.sql
    this.sql.exec(
      'CREATE TABLE IF NOT EXISTS budget (id INTEGER PRIMARY KEY, day TEXT, used INTEGER)',
    )
  }
  async fetch() {
    const day = new Date().toISOString().slice(0, 10)
    const rows = this.sql.exec(
      `INSERT INTO budget VALUES (1, ?, 1)
    ON CONFLICT(id) DO UPDATE SET day=excluded.day,
      used=CASE WHEN day=excluded.day THEN used+1 ELSE 1 END
    WHERE day<>excluded.day OR used<? RETURNING used`,
      day,
      dailyCalls,
    )
    return new Response(null, { status: [...rows].length ? 204 : 429 })
  }
}

function encode(bytes: Uint8Array) {
  if ('toBase64' in bytes && typeof bytes.toBase64 === 'function')
    return bytes.toBase64() as string
  let s = ''
  for (let i = 0; i < bytes.length; i += 16384)
    s += String.fromCharCode(...bytes.subarray(i, i + 16384))
  return btoa(s)
}
function json(value: unknown, status = 200) {
  return Response.json(value, {
    status,
    headers: {
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex',
      ...(status === 429 ? { 'Retry-After': '60' } : {}),
    },
  })
}
const fail = (status: number) =>
  json(
    { error: status === 429 ? 'Scan limit reached' : 'Scan unavailable' },
    status,
  )

export async function scanRequest(req: Request, env: ScanEnv) {
  if (req.method !== 'POST') return fail(405)
  if (
    req.headers.get('Origin') !== new URL(req.url).origin ||
    req.headers.get('X-Byproduct-Scan') !== '1' ||
    (req.headers.has('Sec-Fetch-Site') &&
      req.headers.get('Sec-Fetch-Site') !== 'same-origin')
  )
    return fail(403)
  if (
    req.headers.get('Content-Type') !== 'image/jpeg' ||
    req.headers.has('Content-Encoding')
  )
    return fail(415)
  const size = Number(req.headers.get('Content-Length'))
  if (!Number.isSafeInteger(size) || size <= 0 || size > uploadLimit)
    return fail(413)
  const { OPENROUTER_API_KEY: key, SCAN_LIMIT: limit, SCAN_QUOTA: quota } = env
  if (!key || !limit || !quota) return fail(503)
  try {
    const bytes = new Uint8Array(await req.arrayBuffer())
    if (size !== bytes.length || !scanJpeg(bytes)) return fail(400)
    const local = await limit.limit({
      key: req.headers.get('CF-Connecting-IP') || 'local',
    })
    if (!local.success) return fail(429)
    const image = encode(bytes)
    const counter = quota.getByName('byproduct')
    for (const model of [primary, backup]) {
      req.signal.throwIfAborted()
      const token = await counter.fetch('https://quota/reserve')
      if (!token.ok) return fail(token.status === 429 ? 429 : 503)
      try {
        const response = await fetch(
          'https://openrouter.ai/api/v1/chat/completions',
          {
            method: 'POST',
            redirect: 'manual',
            headers: {
              Authorization: 'Bearer ' + key,
              'Content-Type': 'application/json',
              'HTTP-Referer': 'https://byproduct.io',
              'X-Title': 'byproduct',
            },
            signal: AbortSignal.any([
              req.signal,
              AbortSignal.timeout(model === primary ? 7000 : 8500),
            ]),
            body: JSON.stringify(payload(model, image)),
          },
        )
        if ([401, 402, 403, 429].includes(response.status)) return fail(503)
        if (!response.ok) continue
        const { choices } = (await response.json()) as {
          choices?: {
            finish_reason?: string
            message?: { content?: unknown }
          }[]
        }
        const content = choices?.[0]?.message?.content
        if (
          choices?.[0]?.finish_reason !== 'stop' ||
          typeof content !== 'string'
        )
          continue
        const reading = parseReading(JSON.parse(content))
        if (reading) return json({ model, reading })
      } catch {
        if (req.signal.aborted) return fail(499)
        // One bounded retry on a second Gemini model. Never log upstream bodies.
      }
    }
  } catch {
    return fail(503)
  }
  return fail(502)
}
