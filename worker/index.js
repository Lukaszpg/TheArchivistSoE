import { decode, encode } from '../public/armory/save.js'
import { pack } from '../public/armory/snapshot.js'

const armory = 'https://lukaszpg.github.io/TheArchivistSoE/armory/'
const origin = new URL(armory).origin
const maxLength = 8192
const headers = { 'Access-Control-Allow-Origin': origin, 'Cache-Control': 'no-store' }
const error = (status, message) => new Response(message, { status, headers })
const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')

async function snapshot(request) {
  // Check streamed bodies too. Content-Length may be missing.
  if (!request.body || Number(request.headers.get('Content-Length')) > maxLength) return null
  let hash = ''
  for await (const chunk of request.body) {
    if (chunk.length + hash.length > maxLength) return null
    hash += String.fromCharCode(...chunk)
  }
  if (!hash.startsWith('#v2.')) return null
  // Use the Armory's own bounded decoder and rebuild the snapshot so only
  // supported fields reach storage. The digest ignores compression differences.
  const build = await decode(hash)
  const canonical = await encode(build)
  if (canonical.length > maxLength) return null
  const digest = await crypto.subtle.digest('SHA-256', pack(build))
  return { hash: canonical, digest: hex(new Uint8Array(digest)) }
}

async function create(request, env) {
  if (request.headers.get('Origin') !== origin) return error(403, 'Use the SoE Armory.')
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'text/plain') {
    return error(415, 'Expected a build snapshot.')
  }
  const key = request.headers.get('CF-Connecting-IP') || 'local'
  if (!(await env.CREATES.limit({ key })).success) return error(429, 'Please try again in a minute.')
  const data = await snapshot(request).catch(() => null)
  if (!data) return error(400, 'Invalid or oversized build.')

  // The unique digest handles concurrent submissions. Never replace a
  // previous snapshot, even if a randomly generated code collides.
  const code = hex(crypto.getRandomValues(new Uint8Array(10)))
  const inserted = await env.DB.prepare(
    'INSERT INTO builds (code, digest, snapshot) VALUES (?, ?, ?) ON CONFLICT DO NOTHING RETURNING code',
  ).bind(code, data.digest, data.hash).first()
  const row = inserted || await env.DB.prepare('SELECT code FROM builds WHERE digest = ?').bind(data.digest).first()
  if (!row) return error(503, 'Try again.')
  return Response.json({ code: row.code }, { headers })
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    try {
      if (request.method === 'POST' && pathname === '/builds') return await create(request, env)
      if (['GET', 'HEAD'].includes(request.method) && /^\/[a-f0-9]{20}$/.test(pathname)) {
        const row = await env.DB.prepare('SELECT snapshot FROM builds WHERE code = ?')
          .bind(pathname.slice(1)).first()
        if (row && /^#v2\.[\w-]+$/.test(row.snapshot)) {
          return new Response(null, {
            status: 302,
            headers: { Location: armory + row.snapshot, 'Referrer-Policy': 'no-referrer' },
          })
        }
      }
      return error(404, 'Build not found. Check the link or ask the player to share it again.')
    } catch {
      return error(503, 'Armory short links are temporarily unavailable.')
    }
  },
}
