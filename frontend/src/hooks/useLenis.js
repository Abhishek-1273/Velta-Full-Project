import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

/**
 * Synchronizes an imperative window scroll jump (e.g. from discrete wheel-gated
 * carousels/decks) with the active Lenis instance so inertia never fights it.
 */
export function syncLenisScroll(top) {
  if (typeof window === 'undefined') return
  const activeLenis = window.__veltaLenis
  if (activeLenis) {
    activeLenis.scrollTo(top, { immediate: true, force: true })
    return
  }
  window.scrollTo({ top, behavior: 'auto' })
}

/**
 * Mounts scoped buttery-smooth Lenis inertia scrolling with:
 * - prefers-reduced-motion respect
 * - capture-phase defaultPrevented bypass for 1-by-1 wheel-gated sections
 * - optional ScrollTrigger / external scroll listener sync
 */
/** Shared Lenis factory so every scroll setup uses the same easing and orientation. */
export function createLenis({ duration = 1.1, wheelMultiplier = 1.0, touchMultiplier = 1.15, respectDefaultPrevented = true } = {}) {
  return new Lenis({
    duration,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier,
    touchMultiplier,
    prevent: (node) => node.hasAttribute('data-lenis-prevent'),
    ...(respectDefaultPrevented ? { virtualScroll: ({ event }) => !event.defaultPrevented } : {}),
  })
}

export function useLenis({ duration = 1.1, onScroll } = {}) {
  const lenisRef = useRef(null)
  const onScrollRef = useRef(onScroll)
  onScrollRef.current = onScroll

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return undefined

    const lenis = createLenis({ duration })

    lenisRef.current = lenis
    window.__veltaLenis = lenis
    if (
      document.documentElement.hasAttribute('data-preloader-open') ||
      (document.querySelector('[aria-label="Site loading preloader"]') && !window.__VELTAZ_PRELOADER_DONE__)
    ) {
      lenis.stop()
    }

    let unsubScroll
    if (typeof onScrollRef.current === 'function') {
      unsubScroll = lenis.on('scroll', (...args) => onScrollRef.current?.(...args))
    }

    let rafId = 0
    const raf = (time) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(raf)
    }
    rafId = window.requestAnimationFrame(raf)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      if (typeof unsubScroll === 'function') unsubScroll()
      if (window.__veltaLenis === lenis) {
        window.__veltaLenis = null
      }
      lenisRef.current = null
      lenis.destroy()
    }
  }, [duration])

  return lenisRef
}
