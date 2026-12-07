import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Scroll-scrubbed pinned hero choreography shared across service detail pages.
 * Runs cleanly on both desktop (> 820px) and mobile (<= 820px) unless reduced motion is preferred.
 */
export function useServiceHeroScroll(
  heroSectionRef,
  wordRef,
  stageRef,
  {
    desktopWordY = 38,
    desktopWordScaleY = 1.22,
    desktopWordOpacity = 0.36,
    desktopStageStartY = 22,
    mobileWordY = 24,
    mobileWordScaleY = 1.18,
    mobileWordOpacity = 0.26,
    mobileStageStartY = 14,
  } = {}
) {
  useEffect(() => {
    const heroEl = heroSectionRef.current
    const wordEl = wordRef.current
    const stageEl = stageRef.current
    if (!heroEl || !wordEl || !stageEl) return undefined

    const mm = gsap.matchMedia()

    mm.add('(min-width: 821px) and (prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: heroEl,
          start: 'top top',
          end: '+=460',
          pin: true,
          anticipatePin: 1,
          scrub: true,
          fastScrollEnd: true,
          invalidateOnRefresh: true,
        },
      })

      tl.fromTo(
        stageEl,
        { y: desktopStageStartY, scale: 0.97, force3D: true },
        { y: -16, scale: 1.03, force3D: true, ease: 'power1.out' },
        0
      ).fromTo(
        wordEl,
        { y: 0, scaleY: 1.06, opacity: 1, force3D: true },
        {
          y: desktopWordY,
          scaleY: desktopWordScaleY,
          opacity: desktopWordOpacity,
          force3D: true,
          ease: 'none',
        },
        0
      )
    })

    mm.add('(max-width: 820px) and (prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: heroEl,
          start: 'top top',
          end: '+=280',
          pin: true,
          anticipatePin: 1,
          scrub: true,
          fastScrollEnd: true,
          invalidateOnRefresh: true,
        },
      })

      tl.fromTo(
        stageEl,
        { y: mobileStageStartY, scale: 0.97, force3D: true },
        { y: -12, scale: 1.03, force3D: true, ease: 'power1.out' },
        0
      ).fromTo(
        wordEl,
        { y: 0, scaleY: 1.05, opacity: 1, force3D: true },
        {
          y: mobileWordY,
          scaleY: mobileWordScaleY,
          opacity: mobileWordOpacity,
          force3D: true,
          ease: 'none',
        },
        0
      )
    })

    return () => mm.revert()
  }, [
    heroSectionRef,
    wordRef,
    stageRef,
    desktopWordY,
    desktopWordScaleY,
    desktopWordOpacity,
    desktopStageStartY,
    mobileWordY,
    mobileWordScaleY,
    mobileWordOpacity,
    mobileStageStartY,
  ])
}
