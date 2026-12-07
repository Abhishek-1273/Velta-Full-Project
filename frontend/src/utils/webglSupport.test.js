import { describe, it, expect, vi, beforeEach } from 'vitest'

function stubCanvas(renderer, { webgl = true } = {}) {
  const gl = {
    getExtension: (n) => (n === 'WEBGL_debug_renderer_info' ? { UNMASKED_RENDERER_WEBGL: 1 } : { loseContext() {} }),
    getParameter: () => renderer,
  }
  vi.spyOn(document, 'createElement').mockImplementation((tag) =>
    tag === 'canvas' ? { getContext: () => (webgl ? gl : null) } : Object.getPrototypeOf(document).createElement.call(document, tag)
  )
}

async function fresh() {
  vi.resetModules()
  return (await import('./webglSupport.js')).canRunHeavyWebGL
}

beforeEach(() => vi.restoreAllMocks())

describe('canRunHeavyWebGL', () => {
  it('rejects software rasterisers (SwiftShader, llvmpipe)', async () => {
    stubCanvas('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device), SwiftShader driver)')
    expect((await fresh())()).toBe(false)
    stubCanvas('llvmpipe (LLVM 15.0.7, 256 bits)')
    expect((await fresh())()).toBe(false)
  })
  it('accepts a hardware GPU', async () => {
    stubCanvas('ANGLE (Apple, Apple M2, OpenGL 4.1)')
    expect((await fresh())()).toBe(true)
  })
  it('rejects when WebGL is unavailable', async () => {
    stubCanvas('', { webgl: false })
    expect((await fresh())()).toBe(false)
  })
})
