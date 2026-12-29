import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Miniflare, convertV4MiniflareOptions } from 'miniflare'
import { example } from '../public/armory/example.js'
import { encode, decode } from '../public/armory/save.js'
import worker from './index.js'

const origin = 'https://lukaszpg.github.io'
const config = JSON.parse(readFileSync('wrangler.json', 'utf8'))
const service = `https://${config.name}.example`
const { name, ...limits } = config.ratelimits[0]
const headers = { Origin: origin, 'Content-Type': 'text/plain;charset=UTF-8' }
const hash = await encode(example)

test('Deployed bundle stores only snapshots and redirects to the fixed Armory', async (t) => {
  const mf = new Miniflare(convertV4MiniflareOptions({
    modules: true,
    scriptPath: '.wrangler/check/index.js',
    compatibilityDate: config.compatibility_date,
    d1Databases: config.d1_databases.map((b) => b.binding),
    ratelimits: { [name]: limits },
  }))
  t.after(() => mf.dispose())
  const db = await mf.getD1Database('DB')
  const schema = readFileSync('schema.sql', 'utf8')
  await db.prepare(schema).run()
  const send = (body, extra = {}) => mf.dispatchFetch(service + '/builds', {
    method: 'POST', headers: { ...headers, ...extra }, body,
  })
  const post = async (data) => {
    const response = await send(data)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('access-control-allow-origin'), origin)
    const { code } = await response.json()
    assert.match(code, /^[0-9a-f]{20}$/)
    return code
  }
  const [code, duplicate] = await Promise.all([post(hash), post(hash)])
  assert.equal(duplicate, code)
  assert.notEqual(await post(await encode({ ...example, swap: true })), code)
  await db.prepare(schema).run()
  for (const method of ['GET', 'HEAD']) {
    const response = await mf.dispatchFetch(service + '/' + code + '?url=https://example.com', {
      method, redirect: 'manual',
    })
    assert.equal(response.status, 302)
    const target = new URL(response.headers.get('location'))
    assert.equal(target.origin + target.pathname, origin + '/TheArchivistSoE/armory/')
    assert.deepEqual(await decode(target.hash), example)
  }
  for (const path of ['/', '/builds', '/00000000000000000000', '/https://example.com']) {
    assert.equal((await mf.dispatchFetch(service + path)).status, 404)
  }
  assert.equal((await send(hash, { Origin: 'https://example.com' })).status, 403)
  assert.equal((await send(hash, { 'Content-Type': 'application/json' })).status, 415)
  for (const invalid of ['https://example.com', '#v2.bad', '#v1.old', hash.slice(0, -6), 'x'.repeat(8193)]) {
    assert.equal((await send(invalid)).status, 400)
  }
  assert.equal(await db.prepare('SELECT COUNT(*) AS count FROM builds').first('count'), 2)
})

test('Throttled requests and offline storage do not expose internal errors', async () => {
  const request = () => new Request(service + '/builds', { method: 'POST', headers, body: hash })
  const env = { CREATES: { limit: async () => ({ success: false }) } }
  assert.equal((await worker.fetch(request(), env)).status, 429)
  env.CREATES.limit = async () => ({ success: true })
  assert.equal((await worker.fetch(request(), env)).status, 503)
})
