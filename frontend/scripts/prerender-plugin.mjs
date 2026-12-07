// Build-time "head prerender": after `vite build`, writes one HTML file per route with that route's
// own <title>, description, canonical, robots, Open Graph, Twitter and JSON-LD already in the markup,
// plus 404.html (noindex) for unknown URLs. The page body is still rendered by React in the browser,
// so crawlers and social scrapers get correct metadata without executing JavaScript.
import fs from 'node:fs'
import path from 'node:path'
import { ROUTE_META, buildHeadTags } from '../src/seo/routeMeta.js'

const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const escText = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;')

function removeExisting(html, tag) {
  if (tag.kind === 'title') return html.replace(/<title>[\s\S]*?<\/title>\s*/i, '')
  if (tag.kind === 'jsonld') return html
  const attr = tag.attrs.name ? `name="${tag.attrs.name}"` : tag.attrs.property ? `property="${tag.attrs.property}"` : `rel="${tag.attrs.rel}"`
  const re = new RegExp(`<${tag.kind}\\s+${attr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^>]*>\\s*`, 'i')
  return html.replace(re, '')
}

function serialize(tag) {
  if (tag.kind === 'title') return `<title>${escText(tag.text)}</title>`
  if (tag.kind === 'jsonld') return tag.text ? `<script type="application/ld+json" id="route-jsonld">${tag.text.replace(/</g, '\\u003c')}</script>` : ''
  const attrs = Object.entries(tag.attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ')
  return `<${tag.kind} ${attrs} />`
}

export function renderRoute(template, pathname) {
  const { tags } = buildHeadTags(pathname)
  let html = template
  tags.forEach((t) => { html = removeExisting(html, t) })
  // Tags that only exist for known routes must not leak from the template into e.g. 404.html
  html = html
    .replace(/<link\s+rel="canonical"[^>]*>\s*/i, '')
    .replace(/<meta\s+property="og:url"[^>]*>\s*/i, '')
    .replace(/<meta\s+name="twitter:url"[^>]*>\s*/i, '')
  const block = tags.map(serialize).filter(Boolean).map((l) => `    ${l}`).join('\n')
  return html.replace('</head>', `${block}\n  </head>`)
}

const ROUTE_IMAGE_PRELOADS = {
  '/contact': '/logo/logo-white.png',
  '/kin-property': 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796497780/kin-case_gnb7ed.webp',
  '/careers': 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796497779/career-home_n9hylb.webp',
  '/automation-systems': 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796497780/workflow-automation-loop_lfxigg.webp',
  '/performance-marketing': 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796497781/Glowing_Growth_Chart_Laptop_Workspace_qzygci.png',
  '/content': 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796497780/content-desk-setup_blsibp.webp',
}

/** Maps each route to the build files its page chunk needs (beyond the entry's own preloads). */
export function routeChunkHints(manifest, routerSource) {
  const lazyMap = {}
  for (const m of routerSource.matchAll(/const (\w+) = lazy\(\(\) => import\('\.\.\/(pages\/[^']+)'\)\)/g)) lazyMap[m[1]] = `src/${m[2]}`
  const routes = {}
  const motionRoutes = new Set()
  for (const m of routerSource.matchAll(/\{ (?:path: '([^']+)'|index: true), element: (with(?:Motion)?Suspense)\((\w+)\) \}/g)) {
    const comp = lazyMap[m[3]]
    if (comp) {
      const route = m[1] ? `/${m[1]}` : '/'
      routes[route] = comp
      if (m[2] === 'withMotionSuspense') motionRoutes.add(route)
    }
  }
  const entryKey = Object.keys(manifest).find((k) => manifest[k].isEntry)
  const seen = new Set()
  const collect = (key, out) => {
    if (!key || seen.has(key) || !manifest[key]) return
    seen.add(key)
    out.js.push(manifest[key].file)
    ;(manifest[key].css || []).forEach((c) => out.css.push(c))
    ;(manifest[key].imports || []).forEach((k) => collect(k, out))
  }
  const entryOut = { js: [], css: [] }
  collect(entryKey, entryOut)
  const entryFiles = new Set([...entryOut.js, ...entryOut.css])
  const hints = {}
  for (const [route, comp] of Object.entries(routes)) {
    seen.clear()
    const out = { js: [], css: [] }
    collect(comp, out)
    hints[route] = {
      js: [...new Set(out.js)].filter((f) => !entryFiles.has(f)),
      css: [...new Set(out.css)].filter((f) => !entryFiles.has(f)),
    }
  }
  // Preload motionFeatures only for routes wrapped in MotionScope
  const extra = { js: [], css: [] }
  seen.clear()
  collect('src/lib/motionFeatures.js', extra)
  const extraJs = extra.js.filter((f) => !entryFiles.has(f))
  for (const route of motionRoutes) {
    if (hints[route]) {
      hints[route].js = [...new Set([...hints[route].js, ...extraJs])]
    }
  }
  return hints
}

function withHints(html, hint, route) {
  const imageHref = route ? ROUTE_IMAGE_PRELOADS[route] : null
  const tags = [
    ...(imageHref ? [`    <link rel="preload" as="image" href="${esc(imageHref)}" fetchpriority="high" />`] : []),
    ...((hint?.css || []).map((f) => `    <link rel="stylesheet" crossorigin href="/${f}" />`)),
    ...((hint?.js || []).map((f) => `    <link rel="modulepreload" crossorigin href="/${f}" />`)),
  ]
  return tags.length ? html.replace('</head>', `${tags.join('\n')}\n  </head>`) : html
}

export default function prerenderPlugin() {
  let outDir = 'dist'
  return {
    name: 'velta-head-prerender',
    apply: 'build',
    configResolved(cfg) { outDir = path.resolve(cfg.root, cfg.build.outDir) },
    closeBundle() {
      const indexPath = path.join(outDir, 'index.html')
      if (!fs.existsSync(indexPath)) return
      const template = fs.readFileSync(indexPath, 'utf8')
      const manifestPath = path.join(outDir, '.vite', 'manifest.json')
      let hints = {}
      if (fs.existsSync(manifestPath)) {
        hints = routeChunkHints(JSON.parse(fs.readFileSync(manifestPath, 'utf8')), fs.readFileSync('src/router/router.jsx', 'utf8'))
        fs.rmSync(path.join(outDir, '.vite'), { recursive: true, force: true })
      }
      fs.writeFileSync(indexPath, withHints(renderRoute(template, '/'), hints['/'], '/'))
      let count = 0
      for (const route of Object.keys(ROUTE_META)) {
        if (route === '/') continue
        fs.writeFileSync(path.join(outDir, `${route.slice(1)}.html`), withHints(renderRoute(template, route), hints[route], route))
        count++
      }
      fs.writeFileSync(path.join(outDir, '404.html'), withHints(renderRoute(template, '/__not-found__'), hints['*']))
      console.log(`[prerender] wrote head metadata for ${count + 1} routes + 404.html`)
    },
  }
}
