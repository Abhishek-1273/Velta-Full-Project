// Decides whether the heavy 3D hero (three.js, transmission material) should mount.
// Software rasterisers (SwiftShader, llvmpipe) and very low-memory / data-saver devices
// cannot run it without blocking the main thread, so they get the same hero without the 3D scene.

let cached

const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|microsoft basic render/i

export function canRunHeavyWebGL() {
  if (cached !== undefined) return cached
  cached = false
  if (typeof window === 'undefined') return cached

  try {
    const nav = navigator
    if (nav.connection?.saveData) return cached
    if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) return cached

    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    if (!gl) return cached

    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    cached = !SOFTWARE_RENDERER.test(renderer)
  } catch {
    cached = false
  }
  return cached
}

/** Runs fn when the browser is idle (or after `timeout` ms), returns a cancel function. */
export function whenIdle(fn, timeout = 1500) {
  if (typeof window === 'undefined') return () => {}
  if ('requestIdleCallback' in window) {
    const id = window.requestIdleCallback(fn, { timeout })
    return () => window.cancelIdleCallback(id)
  }
  const id = window.setTimeout(fn, 200)
  return () => window.clearTimeout(id)
}
