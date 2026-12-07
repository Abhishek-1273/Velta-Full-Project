import { buildHeadTags } from './routeMeta.js'

function upsert(tag) {
  let el = document.head.querySelector(tag.key)
  if (tag.kind === 'title') {
    document.title = tag.text
    return
  }
  if (tag.kind === 'jsonld') {
    if (!tag.text) {
      el?.remove()
      return
    }
    if (!el) {
      el = document.createElement('script')
      el.type = 'application/ld+json'
      el.id = 'route-jsonld'
      document.head.appendChild(el)
    }
    el.textContent = tag.text
    return
  }
  if (!el) {
    el = document.createElement(tag.kind)
    document.head.appendChild(el)
  }
  Object.entries(tag.attrs).forEach(([k, v]) => el.setAttribute(k, v))
}

/** Applies title, description, canonical, robots, Open Graph, Twitter and JSON-LD for the current route. */
export function applyRouteMeta(pathname) {
  const { tags } = buildHeadTags(pathname)
  tags.forEach(upsert)
  if (!tags.some((t) => t.key === 'link[rel="canonical"]')) {
    // Unknown URL or admin: remove canonical/url tags left over from the previous route
    ;['link[rel="canonical"]', 'meta[property="og:url"]', 'meta[name="twitter:url"]'].forEach((sel) =>
      document.head.querySelector(sel)?.remove()
    )
  }
}
