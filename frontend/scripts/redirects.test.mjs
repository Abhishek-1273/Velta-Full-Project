import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import { readAliases } from './gen-redirects.mjs'
import { isKnownRoute } from '../src/seo/routeMeta.js'

const aliases = readAliases(fs.readFileSync('src/router/router.jsx', 'utf8'))

describe('server-side redirects', () => {
  it('finds the alias routes', () => {
    expect(aliases.length).toBeGreaterThan(30)
  })

  it('every alias points to a real route (no chains, no dead targets)', () => {
    const sources = new Set(aliases.map(([from]) => from))
    for (const [from, to] of aliases) {
      expect(isKnownRoute(to), `${from} -> ${to}`).toBe(true)
      expect(sources.has(to), `redirect chain ${from} -> ${to}`).toBe(false)
    }
  })

  it('nginx-redirects.conf and vercel.json match the router (run `npm run gen:redirects` if this fails)', () => {
    const nginx = fs.readFileSync('nginx-redirects.conf', 'utf8')
    const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'))
    for (const [from, to] of aliases) {
      expect(nginx).toContain(`    ${from} ${to};`)
      expect(vercel.redirects).toContainEqual({ source: from, destination: to, permanent: true })
    }
    expect(vercel.redirects.length).toBe(aliases.length)
  })
})
