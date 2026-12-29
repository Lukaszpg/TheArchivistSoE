import { readFileSync, writeFileSync } from 'node:fs'
import { env } from 'node:process'

// Only the public Worker origin crosses from the deploy job into the Pages build.
const origin = env.ARMORY_LINK_ORIGIN
const config = JSON.parse(readFileSync(new URL('./wrangler.json', import.meta.url), 'utf8'))
const match = /^https:\/\/([a-z0-9-]+)\.[a-z0-9-]+\.workers\.dev$/.exec(origin)
if (!match || match[1] !== config.name) {
  throw new Error('Invalid Armory link service origin.')
}
const file = 'dist/armory/index.html'
const html = readFileSync(file, 'utf8')
const meta = 'name="armory-links" content=""'
const policy = "default-src 'self';"
if (!html.includes(meta) || !html.includes(policy)) throw new Error('Armory configuration markers missing.')
writeFileSync(file, html
  .replace(meta, `name="armory-links" content="${origin}"`)
  .replace(policy, `${policy} connect-src 'self' ${origin};`))
