import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { createLenis } from './useLenis.js'

/**
 * Lenis inertia scrolling driven by the GSAP ticker so ScrollTrigger stays in sync.
 * Used by the pages whose animations are GSAP/ScrollTrigger based.
 * - Skipped for prefers-reduced-motion (native scrolling is kept).
 * - Exposes the instance through the returned ref (for programmatic scrollTo) and window.__veltaLenis.
 *
 * Options: duration, wheelMultiplier, touchMultiplier, scrollToTop (reset to top unless URL has a hash).
 */
export function useLenisGsap({ duration = 1.05, wheelMultiplier = 1.0, touchMultiplier = 1.15, scrollToTop = false } = {}) {
  const lenisRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    gsap.registerPlugin(ScrollTrigger)

    // These pages never relied on the defaultPrevented bypass, so keep their original behaviour.
    const lenis = createLenis({ duration, wheelMultiplier, touchMultiplier, respectDefaultPrevented: false })
    lenisRef.current = lenis
    window.__veltaLenis = lenis

    if (scrollToTop && !window.location.hash) lenis.scrollTo(0, { immediate: true })
    if (
      document.documentElement.hasAttribute('data-preloader-open') ||
      (document.querySelector('[aria-label="Site loading preloader"]') && !window.__VELTAZ_PRELOADER_DONE__)
    ) {
      lenis.stop()
    }

    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(500, 33)

    return () => {
      gsap.ticker.remove(tick)
      lenisRef.current = null
      if (window.__veltaLenis === lenis) window.__veltaLenis = null
      lenis.destroy()
    }
  }, [duration, wheelMultiplier, touchMultiplier, scrollToTop])

  return lenisRef
}
