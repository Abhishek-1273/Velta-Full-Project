import { useId, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import styles from './RocketHero.module.css'

gsap.registerPlugin(ScrollTrigger)

// [cx, cy, r] on a 1600 x 900 canvas — lower center leaves a calm saddle for the idle rocket
const BACKS = [
  [40, 520, 150],
  [220, 490, 135],
  [350, 565, 125],
  [130, 635, 180],
  [1580, 480, 150],
  [1430, 540, 135],
  [1300, 610, 120],
]
const PINK = [
  [40, 685, 115],
  [150, 635, 110],
  [270, 675, 100],
  [360, 745, 95],
  [470, 790, 90],
  [570, 825, 85],
  [660, 860, 80],
]
const GREEN = [
  [1560, 595, 140],
  [1430, 650, 125],
  [1320, 715, 110],
  [1230, 785, 98],
  [1150, 835, 88],
  [1070, 875, 78],
]
const FRONT = [
  [90, 825, 145],
  [290, 795, 150],
  [500, 850, 130],
  [640, 880, 105],
  [745, 895, 90],
  [855, 895, 90],
  [1000, 885, 98],
  [1160, 860, 115],
  [1330, 880, 130],
  [1500, 830, 150],
  [1640, 860, 135],
]

// [cx, cy, r, twinkleGroup, hasSparkle] for cosmic dark-mode sky
const STARS = [
  [85, 95, 1.3, 0, false],
  [165, 165, 1.8, 1, false],
  [235, 72, 2.2, 2, true],
  [310, 210, 1.2, 0, false],
  [395, 125, 1.6, 1, false],
  [460, 68, 1.4, 2, false],
  [525, 185, 1.5, 0, false],
  [615, 85, 2.1, 1, true],
  [710, 110, 1.2, 2, false],
  [890, 92, 1.4, 0, false],
  [975, 145, 1.7, 1, false],
  [1040, 74, 2.2, 2, true],
  [1135, 190, 1.3, 0, false],
  [1215, 110, 1.6, 1, false],
  [1295, 65, 1.4, 2, false],
  [1370, 175, 2.0, 0, true],
  [1455, 98, 1.3, 1, false],
  [1530, 155, 1.8, 2, false],
  [120, 285, 1.6, 1, false],
  [205, 345, 2.1, 2, true],
  [280, 295, 1.2, 0, false],
  [355, 395, 1.5, 1, false],
  [445, 315, 1.7, 2, false],
  [540, 365, 1.3, 0, false],
  [1070, 355, 1.4, 1, false],
  [1160, 310, 1.7, 2, false],
  [1245, 385, 1.2, 0, false],
  [1325, 295, 2.0, 1, true],
  [1415, 355, 1.5, 2, false],
  [1510, 275, 1.3, 0, false],
  [65, 425, 1.5, 2, false],
  [185, 445, 1.2, 0, false],
  [1485, 420, 1.6, 1, false],
  [1555, 385, 1.2, 2, false],
  [585, 415, 1.4, 1, false],
  [1015, 415, 1.4, 0, false],
  [765, 58, 1.5, 2, false],
  [845, 62, 1.6, 1, false],
]

const Puffs = ({ data, fill, floor, driftClass }) => (
  <g className={driftClass} style={{ fill }}>
    {data.map(([x, y, r], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r={r} />
        <polygon
          points={`${x - r},${y} ${x + r},${y} ${x + r + 0.4 * floor},${y + floor} ${x - r - 0.4 * floor},${y + floor}`}
        />
      </g>
    ))}
  </g>
)

const Layer = ({ name, layerClass = '', children }) => (
  <svg
    className={`${styles.layer} ${layerClass} ${name}`}
    viewBox="0 0 1600 900"
    preserveAspectRatio="xMidYMax slice"
    aria-hidden="true"
  >
    {children}
  </svg>
)

const Grad = ({ id, y1, y2, from, to, fromOpacity = 1, toOpacity = 1 }) => (
  <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={y1} x2="0" y2={y2}>
    <stop offset="0" style={{ stopColor: from, stopOpacity: fromOpacity }} />
    <stop offset="1" style={{ stopColor: to, stopOpacity: toOpacity }} />
  </linearGradient>
)

export default function RocketHero({
  theme = 'light',
  brand = 'VeltaZ',
  showBrand = false,
  kicker = 'SOFTWARE & AI · VELTAZ',
  titleLineOne = ['We', 'build', 'systems', 'for'],
  titleLineTwo = [
    { text: 'growth', accent: true },
    { text: 'of', accent: false },
    { text: 'your', accent: false },
    { text: 'business', accent: true },
  ],
  showArrowBadge = true,
  subtitle = 'We engineer high-performance platforms, custom software, and autonomous AI workflows built to scale your business.',
  primary = 'Discuss Your Business',
  primaryTo = '/contact',
  secondary = 'Explore Our Work',
  secondaryHref = '#work',
  onSecondaryClick,
}) {
  const root = useRef(null)
  const uid = useId().replace(/:/g, '')
  const sunGradId = `rh-sg-${uid}`
  const pinkGradId = `rh-pk-${uid}`
  const greenGradId = `rh-gr-${uid}`
  const frontGradId = `rh-fg-${uid}`
  const plumeCoreGradId = `rh-pc-${uid}`
  const vaporGradId = `rh-vp-${uid}`

  const fullTitle = [
    ...titleLineOne,
    ...titleLineTwo.map((t) => (typeof t === 'string' ? t : t.text)),
  ].join(' ')

  useLayoutEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return undefined

    const mm = gsap.matchMedia(root)
    let playIntro = null

    mm.add(
      {
        m: '(max-width: 767.98px)',
        d: '(min-width: 768px)',
        any: '(min-width: 0px)',
      },
      (c) => {
        const hasPlayedHeroIntro =
          typeof window !== 'undefined' && Boolean(window.__VELTAZ_HERO_INTRO_DONE__)

        const hasActivePreloader =
          typeof window !== 'undefined' &&
          !window.__VELTAZ_PRELOADER_DONE__ &&
          Boolean(document.querySelector('[aria-label="Site loading preloader"]'))

        // 1) Natural post-preloader entrance: sun -> billowing smoke clouds -> rocket -> copy
        if (!hasPlayedHeroIntro) {
          const markHeroIntroDone = () => {
            if (typeof window !== 'undefined') {
              window.__VELTAZ_HERO_INTRO_DONE__ = true
            }
          }

          const intro = gsap.timeline({
            paused: hasActivePreloader,
            delay: hasActivePreloader ? 0.2 : 0.04,
            onStart: hasActivePreloader ? undefined : markHeroIntroDone,
            onComplete: markHeroIntroDone,
          })
          intro
            // Step 1: Night stars & sun/moon horizon appear gently
            .from('.rh-stars-field', { opacity: 0, duration: 1.5, ease: 'sine.out' }, 0)
            .from('.rh-sun', { y: '28vh', scale: 0.9, opacity: 0, duration: 1.75, ease: 'power2.out' }, 0)
            // Step 2: Horizon mist and smoke clouds roll out slowly behind & below
            .fromTo(
              '.rh-backs',
              { opacity: 0, y: '14vh', scale: 0.92 },
              { opacity: 0.58, y: 0, scale: 1, duration: 1.85, ease: 'sine.out' },
              0.45
            )
            .from('.rh-pink', { x: '-18vw', y: '8vh', opacity: 0, duration: 1.8, ease: 'power2.out' }, 0.55)
            .from('.rh-green', { x: '18vw', y: '8vh', opacity: 0, duration: 1.8, ease: 'power2.out' }, 0.55)
            .from('.rh-front', { y: '26vh', opacity: 0, duration: 1.8, ease: 'power2.out' }, 0.7)
            // Step 3: Heading arrives calmly above the sun
            .from('.rh-kick', { opacity: 0, y: 10, duration: 0.85, ease: 'power2.out' }, 1.0)
            .from('.rh-w', { opacity: 0, y: 16, stagger: 0.085, duration: 0.9, ease: 'power2.out' }, 1.1)
            // Step 4: Rocket peeks out smoothly into the smoke trail ready for launch
            .from('.rh-rocket', { y: '18vh', opacity: 0, duration: 1.85, ease: 'power2.out' }, 1.25)
            .from('.rh-vapor', { opacity: 0, duration: 1.2, ease: 'sine.out' }, 1.65)
            .from('.rh-sub, .rh-btns', { opacity: 0, y: 12, stagger: 0.14, duration: 0.9, ease: 'power2.out' }, 1.85)

          if (showBrand) {
            intro.from('.rh-brand', { opacity: 0, duration: 0.8 }, 1.0)
          }

          if (hasActivePreloader) {
            playIntro = () => {
              markHeroIntroDone()
              ScrollTrigger.refresh()
              intro.play(0)
            }
            window.addEventListener('veltaz:preloader-done', playIntro, { once: true })
          }
        } else {
          gsap.set('.rh-backs', { opacity: 0.58 })
        }

        // 2) Smooth scroll-triggered launch (exhaust smoke builds gradually as rocket climbs)
        gsap.set(['.rh-pink', '.rh-green', '.rh-backs', '.rh-front', '.rh-sun'], {
          transformOrigin: '50% 100%',
        })

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: c.conditions.m ? '+=135%' : '+=165%',
            pin: true,
            scrub: 0.75,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })

        // Rocket cuts dead-center upward, parting CTA buttons, headline words, and kicker left & right as it climbs
        tl.fromTo(
          '.rh-rocket',
          { yPercent: 0, scale: 1 },
          { yPercent: -44, scale: 0.9, transformOrigin: '50% 78.44%', duration: 0.5, ease: 'sine.out' },
          0
        )
          .to('.rh-rocket', { yPercent: -130, scale: 0.52, duration: 0.46, ease: 'power1.in' }, 0.5)
          .fromTo(
            '.rh-plume',
            { opacity: 0, yPercent: 0, scaleY: 0.08, transformOrigin: '50% 78.44%' },
            { opacity: 1, yPercent: -44, scaleY: 1.05, duration: 0.5, ease: 'sine.out' },
            0
          )
          .to('.rh-plume', { yPercent: -150, scaleY: 1.5, duration: 0.46, ease: 'power1.in' }, 0.5)
          .to('.rh-vapor', { opacity: 0, duration: 0.3 }, 0.18)

          // 1) CTA buttons swing open left & right as rocket enters lower center
          .to('.rh-btn-left', { x: -115, rotation: -4, opacity: 0.18, duration: 0.34, ease: 'power2.out' }, 0.04)
          .to('.rh-btn-right', { x: 115, rotation: 4, opacity: 0.18, duration: 0.34, ease: 'power2.out' }, 0.04)

          // 2) Subtitle parts cleanly right as rocket clears the buttons
          .to('.rh-sub', { scale: 1.08, y: -14, opacity: 0, duration: 0.28, ease: 'power2.out' }, 0.14)

          // 3) Headline Line 2 ("growth of" <- | -> "your business") splits outward
          .to('.rh-l2-left', { x: -110, y: -16, rotation: -4, opacity: 0.12, duration: 0.34, ease: 'power2.out' }, 0.18)
          .to('.rh-l2-right', { x: 110, y: -16, rotation: 4, opacity: 0.12, duration: 0.34, ease: 'power2.out' }, 0.18)

          // 4) Headline Line 1 ("We build" <- | -> "systems for ↗") splits outward
          .to('.rh-l1-left', { x: -135, y: -24, rotation: -5, opacity: 0, duration: 0.36, ease: 'power2.out' }, 0.28)
          .to('.rh-l1-right', { x: 135, y: -24, rotation: 5, opacity: 0, duration: 0.36, ease: 'power2.out' }, 0.28)

          // 5) Kicker & overall copy drift cleanly clear as foreground smoke fills screen
          .to('.rh-kick', { y: -44, scale: 0.85, opacity: 0, duration: 0.28, ease: 'power2.out' }, 0.36)
          .to('.rh-copy', { y: '-48vh', duration: 0.55, ease: 'power1.inOut' }, 0.38)
          .to('.rh-copy', { opacity: 0, duration: 0.18 }, 0.52)

          // Cloud parallax + billowing foreground smoke fill
          .fromTo('.rh-front', { yPercent: 0, scale: 1 }, { yPercent: -8, scale: 1.08, duration: 0.5 }, 0)
          .to('.rh-front', { yPercent: -68, scale: 1.24, duration: 0.5, ease: 'power2.inOut' }, 0.5)
          .fromTo('.rh-pink', { scale: 1, yPercent: 0, xPercent: 0 }, { yPercent: -10, scale: 1.24, xPercent: -4, duration: 0.5 }, 0)
          .to('.rh-pink', { yPercent: -56, scale: 1.5, xPercent: -12, duration: 0.5, ease: 'power2.inOut' }, 0.5)
          .fromTo('.rh-green', { scale: 1, yPercent: 0, xPercent: 0 }, { yPercent: -10, scale: 1.24, xPercent: 4, duration: 0.5 }, 0)
          .to('.rh-green', { yPercent: -52, scale: 1.5, xPercent: 12, duration: 0.5, ease: 'power2.inOut' }, 0.5)
          .fromTo('.rh-backs', { opacity: 0.58, scale: 1, yPercent: 0 }, { opacity: 0.92, yPercent: -12, scale: 1.18, duration: 0.5 }, 0)
          .to('.rh-backs', { opacity: 1, yPercent: -75, scale: 1.4, duration: 0.5, ease: 'power2.inOut' }, 0.5)
          .fromTo('.rh-sun', { yPercent: 0 }, { yPercent: -4, duration: 0.5 }, 0)
          .to('.rh-sun', { yPercent: -58, duration: 0.5, ease: 'power2.inOut' }, 0.5)
          .to('.rh-stars-field', { yPercent: -14, duration: 1, ease: 'none' }, 0)
      }
    )

    return () => {
      if (playIntro && typeof window !== 'undefined') {
        window.removeEventListener('veltaz:preloader-done', playIntro)
      }
      mm.revert()
    }
  }, [showBrand])

  return (
    <section
      ref={root}
      aria-label={fullTitle}
      className={`${styles.rh} ${theme === 'dark' ? styles.rhDark : ''}`}
    >
      {showBrand && brand && <div className={`${styles.brand} rh-brand`}>{brand}</div>}

      <Layer name="rh-stars" layerClass={styles.layerStars}>
        <g className="rh-stars-field">
          {STARS.map(([cx, cy, r, group, hasSparkle], idx) => {
            const twinkleClass =
              group === 0
                ? styles.starTwinkleA
                : group === 1
                  ? styles.starTwinkleB
                  : styles.starTwinkleC
            return (
              <g key={idx} className={twinkleClass}>
                {hasSparkle && (
                  <>
                    <circle cx={cx} cy={cy} r={r * 3.4} style={{ fill: 'var(--rh-plcr)' }} opacity="0.22" />
                    <path
                      d={`M${cx} ${cy - r * 3.1}L${cx + r * 0.55} ${cy - r * 0.55}L${cx + r * 3.1} ${cy}L${cx + r * 0.55} ${cy + r * 0.55}L${cx} ${cy + r * 3.1}L${cx - r * 0.55} ${cy + r * 0.55}L${cx - r * 3.1} ${cy}L${cx - r * 0.55} ${cy - r * 0.55}Z`}
                      style={{ fill: 'var(--rh-star)' }}
                      opacity="0.92"
                    />
                  </>
                )}
                <circle cx={cx} cy={cy} r={r} style={{ fill: 'var(--rh-star)' }} />
              </g>
            )
          })}
        </g>
      </Layer>

      <Layer name="rh-backs">
        <Puffs data={BACKS} fill="var(--rh-pale)" floor={600} driftClass={styles.cloudDriftSlow} />
      </Layer>

      <Layer name="rh-sun">
        <defs>
          <Grad id={sunGradId} y1="400" y2="900" from="var(--rh-c1)" to="var(--rh-c2)" />
        </defs>
        <circle cx="800" cy="805" r="395" fill={`url(#${sunGradId})`} />
      </Layer>

      <Layer name="rh-pink">
        <defs>
          <Grad
            id={pinkGradId}
            y1="520"
            y2="900"
            from="var(--rh-pink-top)"
            to="var(--rh-pink)"
          />
        </defs>
        <Puffs data={PINK} fill={`url(#${pinkGradId})`} floor={700} driftClass={styles.cloudDriftLeft} />
      </Layer>

      <Layer name="rh-green">
        <defs>
          <Grad
            id={greenGradId}
            y1="460"
            y2="900"
            from="var(--rh-green-top)"
            to="var(--rh-green)"
          />
        </defs>
        <Puffs data={GREEN} fill={`url(#${greenGradId})`} floor={700} driftClass={styles.cloudDriftRight} />
      </Layer>

      {/* Scroll-driven liftoff exhaust plume (starts seamlessly hidden behind clouds until user scrolls) */}
      <Layer name="rh-plume" layerClass={styles.layerPlume}>
        <defs>
          <Grad
            id={plumeCoreGradId}
            y1="0"
            y2="460"
            from="var(--rh-plume)"
            to="var(--rh-f2)"
            fromOpacity={0.96}
            toOpacity={1}
          />
        </defs>
        <g transform="translate(0,706)">
          <path
            className={styles.plumeBreath}
            d="M792 0C766 190 640 580 410 1240H675Q724 760 760 320Z"
            style={{ fill: 'var(--rh-plcr)' }}
          />
          <path
            className={styles.plumeBreath}
            d="M808 0C834 190 960 580 1190 1240H925Q876 760 840 320Z"
            style={{ fill: 'var(--rh-plcr)' }}
          />
          <path
            d="M794 0C782 110 746 310 645 1240H955C854 310 818 110 806 0Z"
            fill={`url(#${plumeCoreGradId})`}
          />
        </g>
      </Layer>

      <Layer name="rh-rocket" layerClass={styles.layerRocket}>
        <defs>
          <radialGradient id={vaporGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" style={{ stopColor: 'var(--rh-plume)', stopOpacity: 0.9 }} />
            <stop offset="55%" style={{ stopColor: 'var(--rh-plume)', stopOpacity: 0.45 }} />
            <stop offset="100%" style={{ stopColor: 'var(--rh-plume)', stopOpacity: 0 }} />
          </radialGradient>
        </defs>

        <g transform="translate(778,622)">
          {/* Continuous soft pre-launch vapor trail pouring evenly into the smoke clouds */}
          <g className="rh-vapor">
            <ellipse cx="22" cy="96" rx="18" ry="11" fill={`url(#${vaporGradId})`} opacity="0.72" />
            <circle cx="22" cy="88" r="15" className={styles.vaporWispLeft} fill={`url(#${vaporGradId})`} />
            <circle cx="22" cy="90" r="17" className={styles.vaporWispCenter} fill={`url(#${vaporGradId})`} />
            <circle cx="22" cy="88" r="15" className={styles.vaporWispRight} fill={`url(#${vaporGradId})`} />
            <circle cx="22" cy="92" r="19" className={styles.vaporWispTrail} fill={`url(#${vaporGradId})`} />
            <circle cx="22" cy="94" r="16" className={styles.vaporWispTrailAlt} fill={`url(#${vaporGradId})`} />
          </g>

          <g className={styles.rocketHover}>
            {/* Subtle pre-launch ignition glow at nozzle tip */}
            <path
              d="M17 83Q22 104 27 83Z"
              className={styles.flamePulse}
              style={{ fill: 'var(--rh-plume)' }}
            />
            {/* Sleek minimal fuselage */}
            <path
              d="M22 0C34 15 37 42 36 78H8C7 42 10 15 22 0Z"
              style={{ fill: 'var(--rh-rk)' }}
            />
            <path d="M22 0C29 14 31 40 30 78H22Z" fill="#000" opacity=".08" />
            <path
              d="M12.5 35C12.5 22 15.5 12 20 5"
              stroke="#fff"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity=".42"
              fill="none"
            />
            {/* Swept stabilizer fins */}
            <path d="M8 59L-6 87l14-6zM36 59l14 28-14-6z" style={{ fill: 'var(--rh-rk)' }} opacity=".88" />
            {/* Flush engine nozzle bell */}
            <path d="M14 78h16l-2 6H16z" style={{ fill: 'var(--rh-rk)' }} opacity=".74" />
            {/* Minimal understated glass porthole */}
            <circle cx="22" cy="35" r="5.5" style={{ fill: 'var(--rh-rkw)' }} />
            <circle cx="22" cy="35" r="3" style={{ fill: 'var(--rh-plcr)' }} opacity=".4" />
          </g>
        </g>
      </Layer>

      <Layer name="rh-front" layerClass={styles.layerFront}>
        <defs>
          <Grad id={frontGradId} y1="690" y2="960" from="var(--rh-f1)" to="var(--rh-f2)" />
        </defs>
        <g className={styles.cloudFloatFront}>
          <rect x="-300" y="888" width="2200" height="2700" style={{ fill: 'var(--rh-f2)' }} />
          <Puffs data={FRONT} fill={`url(#${frontGradId})`} floor={2600} />
        </g>
      </Layer>

      <div className={`${styles.copy} rh-copy`}>
        {kicker && (
          <div className={`${styles.kickerPill} rh-kick`}>
            <span className={styles.kickerDot} aria-hidden="true" />
            <span>{kicker}</span>
          </div>
        )}

        <h1 className={styles.title} aria-label={fullTitle}>
          <span className={styles.titleLine}>
            {titleLineOne.map((w, i) => {
              const sideClass = i < Math.ceil(titleLineOne.length / 2) ? 'rh-l1-left' : 'rh-l1-right'
              return (
                <span key={i} className={`${styles.word} ${sideClass} rh-w`}>
                  {w}
                </span>
              )
            })}
            {showArrowBadge && (
              <span className={`${styles.arrowBadge} rh-l1-right rh-w`} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="7" y1="17" x2="17" y2="7" />
                  <polyline points="7 7 17 7 17 17" />
                </svg>
              </span>
            )}
          </span>

          <span className={styles.titleLine}>
            {titleLineTwo.map((part, i) => {
              const label = typeof part === 'string' ? part : part.text
              const isAccent = typeof part === 'object' && part.accent
              const sideClass = i < Math.ceil(titleLineTwo.length / 2) ? 'rh-l2-left' : 'rh-l2-right'
              return (
                <span
                  key={i}
                  className={`${styles.word} ${isAccent ? styles.wordAccent : ''} ${sideClass} rh-w`}
                >
                  {label}
                </span>
              )
            })}
          </span>
        </h1>

        {subtitle && <p className={`${styles.subtitle} rh-sub`}>{subtitle}</p>}

        <div className={`${styles.btns} rh-btns`}>
          <Link to={primaryTo} className={`${styles.btn} rh-btn-left`}>
            <span>{primary}</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
          <a
            href={secondaryHref}
            onClick={onSecondaryClick}
            className={`${styles.btn} ${styles.btnOutline} rh-btn-right`}
          >
            <span>{secondary}</span>
            <span aria-hidden="true">&rarr;</span>
          </a>
        </div>
      </div>
    </section>
  )
}
