import { execFileSync } from 'node:child_process'
import { appendFileSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { env } from 'node:process'

// Run from worker/ in the main-branch deployment job only. No account IDs or
// credentials are included in the static site or the deployed Worker.
const account = env.CLOUDFLARE_ACCOUNT_ID
const token = env.CLOUDFLARE_API_TOKEN
if (!/^[a-f0-9]{32}$/i.test(account) || !token) {
  throw new Error('Check the CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN Actions secrets.')
}
async function cloudflare(path, body) {
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
    redirect: 'error',
    signal: AbortSignal.timeout(30000),
  })
  const { success, errors, result } = await response.json()
  if (response.ok && success) return result
  const code = errors?.[0]?.code
  if (path === 'workers/subdomain' && code === 10007) {
    throw new Error('Choose a workers.dev subdomain in Cloudflare Workers & Pages, then rerun the workflow.')
  }
  if (path.endsWith('/settings') && (code === 10007 || response.status === 404)) return null
  throw new Error(`Cloudflare ${path} failed (HTTP ${response.status}, code ${code}). Check token permissions.`)
}

const config = JSON.parse(readFileSync('wrangler.json', 'utf8'))
const { subdomain } = await cloudflare('workers/subdomain')
if (!/^[a-z0-9-]+$/.test(subdomain) || !subdomain) throw new Error('Missing workers.dev subdomain.')
const binding = config.d1_databases[0]
const name = binding.database_name
const settings = await cloudflare(`workers/scripts/${config.name}/settings`)
const databases = await cloudflare('d1/database?name=' + encodeURIComponent(name))
let database = databases.find((db) => db.name === name)
if (settings && !settings.bindings?.some((b) =>
  b.type === 'd1' && b.name === binding.binding && database?.uuid && b.id === database.uuid
)) {
  throw new Error('The Worker already exists with different bindings. Refusing to overwrite it.')
}
database ??= await cloudflare('d1/database', { name })
if (!database.uuid) throw new Error('Missing D1 database identifier.')
binding.database_id = database.uuid
const results = await cloudflare(`d1/database/${database.uuid}/query`, {
  sql: readFileSync('schema.sql', 'utf8'),
})
if (!results[0]?.success) throw new Error('Could not initialize the build table.')

const file = 'wrangler.deploy.json'
writeFileSync(file, JSON.stringify(config))
try {
  execFileSync('wrangler', ['deploy', '--config', file], { stdio: 'inherit' })
} finally {
  rmSync(file, { force: true })
}
const origin = `https://${config.name}.${subdomain}.workers.dev`
if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `origin=${origin}\n`)
