import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import { renderRoute } from './prerender-plugin.mjs'
import { ROUTE_META } from '../src/seo/routeMeta.js'

const template = fs.readFileSync('index.html', 'utf8')
const count = (html, re) => (html.match(re) || []).length

describe('prerendered head', () => {
  it('writes exactly one of each head tag per route, with route-specific values', () => {
    for (const [route, meta] of Object.entries(ROUTE_META)) {
      const html = renderRoute(template, route)
      expect(count(html, /<title>/g), route).toBe(1)
      expect(count(html, /<meta name="description"/g), route).toBe(1)
      // the admin console is noindex and deliberately has no canonical
      expect(count(html, /<link rel="canonical"/g), route).toBe(route.startsWith('/admin') ? 0 : 1)
      expect(count(html, /<meta property="og:title"/g), route).toBe(1)
      expect(count(html, /<meta name="twitter:title"/g), route).toBe(1)
      expect(html).toContain(meta.description.replace(/&/g, '&amp;').replace(/"/g, '&quot;'))
    }
  })

  it('404 output is noindex and has no canonical', () => {
    const html = renderRoute(template, '/__not-found__')
    expect(html).toContain('noindex, nofollow')
    expect(count(html, /<link rel="canonical"/g)).toBe(0)
    expect(count(html, /og:url/g)).toBe(0)
  })

  it('keeps the Organization JSON-LD from index.html', () => {
    expect(renderRoute(template, '/about')).toContain('"@type": "Organization"')
  })
})
