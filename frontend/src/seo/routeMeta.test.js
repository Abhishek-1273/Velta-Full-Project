import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import { ROUTE_META, buildHeadTags, isKnownRoute, canonicalFor, normalizePath } from './routeMeta.js'

const routerSource = fs.readFileSync('src/router/router.jsx', 'utf8')
const sitemap = fs.readFileSync('public/sitemap.xml', 'utf8')

describe('route metadata registry', () => {
  it('has a unique, non-empty title and description for every route', () => {
    const titles = new Set()
    for (const [route, meta] of Object.entries(ROUTE_META)) {
      expect(meta.title.length, route).toBeGreaterThan(10)
      expect(meta.description.length, route).toBeGreaterThan(40)
      expect(titles.has(meta.title), `duplicate title on ${route}`).toBe(false)
      titles.add(meta.title)
    }
  })

  it('covers every real (non-redirect) route in the router', () => {
    const real = [...routerSource.matchAll(/\{ path: '([^']+)', element:/g)].map((m) => `/${m[1]}`).filter((p) => p !== '/*')
    for (const p of [...real, '/']) expect(isKnownRoute(p), p).toBe(true)
  })

  it('lists every indexable route in sitemap.xml and nothing unknown', () => {
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
    for (const loc of locs) {
      const path = normalizePath(new URL(loc).pathname)
      expect(isKnownRoute(path), loc).toBe(true)
      expect(path.startsWith('/admin')).toBe(false)
    }
    const indexable = Object.keys(ROUTE_META).filter((r) => !r.startsWith('/admin'))
    expect(locs.length).toBe(indexable.length)
  })
})

describe('buildHeadTags', () => {
  const get = (tags, key) => tags.find((t) => t.key === key)

  it('emits canonical, Open Graph and Twitter tags for a known route', () => {
    const { tags, noindex } = buildHeadTags('/services')
    expect(noindex).toBe(false)
    expect(get(tags, 'link[rel="canonical"]').attrs.href).toBe('https://www.veltalabs.net/services')
    expect(get(tags, 'meta[property="og:image"]').attrs.content).toMatch(/og-image[^/]*\.png$/)
    expect(get(tags, 'meta[name="twitter:title"]').attrs.content).toBe(ROUTE_META['/services'].title)
    expect(get(tags, 'meta[name="robots"]').attrs.content).toBe('index, follow')
  })

  it('treats a trailing slash as the same canonical URL', () => {
    expect(canonicalFor('/services/')).toBe(canonicalFor('/services'))
    expect(canonicalFor('/')).toBe('https://www.veltalabs.net/')
  })

  it('marks unknown URLs noindex without a canonical', () => {
    const { tags, noindex, known } = buildHeadTags('/does-not-exist')
    expect(known).toBe(false)
    expect(noindex).toBe(true)
    expect(get(tags, 'link[rel="canonical"]')).toBeUndefined()
    expect(get(tags, 'meta[name="robots"]').attrs.content).toBe('noindex, nofollow')
  })

  it('marks the admin console noindex with no canonical or structured data', () => {
    const { tags } = buildHeadTags('/admin')
    expect(get(tags, 'meta[name="robots"]').attrs.content).toBe('noindex, nofollow')
    expect(get(tags, 'link[rel="canonical"]')).toBeUndefined()
    expect(get(tags, 'script#route-jsonld').text).toBe('')
  })

  it('adds Service structured data to service pages and valid JSON-LD everywhere', () => {
    const svc = JSON.parse(get(buildHeadTags('/website-development').tags, 'script#route-jsonld').text)
    expect(svc['@graph'].map((n) => n['@type'])).toEqual(['BreadcrumbList', 'Service'])
    expect(get(buildHeadTags('/').tags, 'script#route-jsonld').text).toBe('')
  })
})
