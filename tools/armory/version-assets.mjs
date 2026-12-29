import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// Vite copies the standalone Armory verbatim. Include the HTML in the cache
// key because a markup-only change can break an older script's DOM bindings.
const dir = 'dist/armory'
const files = readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile())
  .map(entry => join(entry.parentPath, entry.name))
  .sort()
const digest = createHash('sha256')
for (const path of [...files, 'dist/theme.css']) digest.update(path).update(readFileSync(path))
const version = '?v=' + digest.digest('hex').slice(0, 12)

// ES module imports and CSS URLs do not inherit their parent's query string.
const references = {
  html: /(?:href|src)="\.\.?\/[^"]+\.(?:js|css|svg|png)(?=")/g,
  js: /\bfrom\s+['"]\.\/[^'"]+\.js(?=['"])/g,
  css: /url\(['"]?[\w./-]+\.(?:jpg|webp)(?=['"]?\))/g,
}
for (const path of files) {
  const pattern = references[path.split('.').pop()]
  if (!pattern) continue
  const source = readFileSync(path, 'utf8')
  const output = source.replace(pattern, match => match + version)
  if (output !== source) writeFileSync(path, output)
}
