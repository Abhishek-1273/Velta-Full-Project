// Fails a production build when VITE_API_URL is missing or points at localhost.
// Runs automatically before `npm run build` (see "prebuild" in package.json).
// Set ALLOW_LOCAL_API=1 to build a production bundle against a local API on purpose.
import fs from 'node:fs'

function fromDotEnv(name) {
  for (const f of ['.env.production.local', '.env.production', '.env.local', '.env']) {
    if (!fs.existsSync(f)) continue
    const line = fs.readFileSync(f, 'utf8').split(/\r?\n/).find((l) => l.startsWith(`${name}=`))
    if (line) return line.slice(name.length + 1).trim()
  }
  return ''
}

const url = process.env.VITE_API_URL || fromDotEnv('VITE_API_URL')
const problems = []
if (!url) problems.push('VITE_API_URL is not set.')
else if (!/^https?:\/\//.test(url)) problems.push(`VITE_API_URL must start with http(s):// (got "${url}").`)
else if (/localhost|127\.0\.0\.1/.test(url) && process.env.ALLOW_LOCAL_API !== '1')
  problems.push(`VITE_API_URL points at ${url}; a production bundle must not target localhost.`)

if (problems.length) {
  console.error('\n[check-env] Refusing to build:\n  - ' + problems.join('\n  - '))
  console.error('  Set VITE_API_URL (e.g. https://api.example.com/api) or ALLOW_LOCAL_API=1 for local builds.\n')
  process.exit(1)
}
console.log(`[check-env] API base URL: ${url}`)
