# VeltaZ frontend

React 18 + Vite 5 + React Router 6 (CSS Modules, GSAP, Framer Motion, Lenis, three.js).

## Quick start

```bash
npm ci                      # install exactly what package-lock.json says
cp .env.example .env        # then set VITE_API_URL
npm run dev                 # http://localhost:5173
```

| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build (+ per-route head prerender). Fails if `VITE_API_URL` is missing or points at localhost (`ALLOW_LOCAL_API=1` overrides for local production builds). |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint (JS, JSX, TS, TSX, jsx-a11y) |
| `npm run typecheck` | `tsc --noEmit` (strict, TS/TSX files) |
| `npm test` | Vitest unit and component tests |
| `npm run gen:redirects` | Regenerate `nginx-redirects.conf` and `vercel.json` redirects from the alias routes in `src/router/router.jsx` |

## Environment

`VITE_API_URL` is the full API base URL **including any path prefix**, e.g. `https://api.example.com/api`.
Calls are made as `${VITE_API_URL}/contact`, `/careers`, `/auth/*`, `/admin/*`. Confirm with your backend whether
routes are mounted under `/api`; the original project used `http://localhost:5000` in `.env` but
`http://localhost:5000/api` in the dev fallback.

## Deployment

**Docker / nginx**

```bash
docker build --build-arg VITE_API_URL=https://api.example.com/api -t velta-frontend .
docker run -p 8080:80 velta-frontend
```

Files used: `dockerfile`, `nginx.conf`, `nginx-security-headers.conf`, `nginx-redirects.conf` (generated).
nginx serves a real HTTP 404 for unknown URLs, 301s for legacy aliases, and per-route prerendered HTML.
`Content-Security-Policy` is **enforced** (verified: 0 violations across all 19 routes in headless Chrome; Google Fonts/Analytics could not be exercised offline). Tighten `connect-src` to your API origin. To debug a new third-party resource, temporarily rename the header to `Content-Security-Policy-Report-Only`.

**Vercel**: `vercel.json` carries headers, `cleanUrls`, and the same 301 redirects. Unknown URLs get `404.html` with a 404 status.

## How routing and SEO work

* `src/seo/routeMeta.js` is the single registry of titles, descriptions, canonical URLs, Open Graph, Twitter and JSON-LD.
* The client updates the head on navigation (`src/seo/applyMeta.js`).
* At build time `scripts/prerender-plugin.mjs` writes `services.html`, `about.html`, ... with the same head tags already in the markup, plus `404.html` (noindex) and a `modulepreload` hint for each route's chunk. The page body is still rendered by React in the browser (this is head prerendering, not full SSR).
* Muted text uses `--text3`, tuned to WCAG AA contrast (4.5:1) in both themes; keep new small text on that token.
* Add a route: add it to `src/router/router.jsx`, `ROUTE_META`, and `public/sitemap.xml`. `npm test` fails if they drift.

## Project layout

```
src/
  api/         axios instance and error normalisation
  components/  shared UI (Navbar, Footer, VeltaChat, ErrorBoundary, ...)
  hooks/       useLenis, useLenisGsap, useDebouncedValue
  layouts/     RootLayout (preloader, transitions, error boundary)
  pages/       one folder per route (Admin and ContentStudio split into hooks/components)
  router/      route table and legacy redirects
  seo/         route metadata, JSON-LD, head updater
  styles/      shared CSS module (composes) used by several pages
  utils/       WebGL capability check
scripts/       build-time helpers and their tests
```

## Notes

* The 3D hero, the globe and the glass-reveal canvas only run on devices with hardware WebGL; software rasterisers and low-memory or data-saver devices skip them.
* The intro animation plays once per browser session and is skipped for `prefers-reduced-motion`.
* Images: use WebP for new assets. `public/images/og-image.png` (1200x630) is the social share image.
