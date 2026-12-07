import { useEffect, useMemo, useRef, useState } from 'react'
import styles from './AmbientSaaSIcons.module.css'
import {
  HiOutlineRocketLaunch,
  HiOutlineArrowTrendingUp,
  HiOutlineChartBar,
  HiOutlinePresentationChartLine,
  HiOutlineCurrencyDollar,
  HiOutlineBanknotes,
  HiOutlineUserGroup,
  HiOutlineFunnel,
  HiOutlineShieldCheck,
  HiOutlineGlobeAlt,
  HiOutlineTrophy,
  HiOutlineBolt
} from 'react-icons/hi2'

/**
 * 12 Curated SaaS Growth, Revenue, Scaling & Conversion Icons
 */
const SAAS_GROWTH_ICONS = [
  HiOutlineRocketLaunch,           // Scale & Product Launch
  HiOutlineArrowTrendingUp,        // ARR Growth & Momentum
  HiOutlineChartBar,               // Metrics & Telemetry
  HiOutlinePresentationChartLine,  // Executive Strategy
  HiOutlineCurrencyDollar,         // Revenue & Monetization
  HiOutlineBanknotes,              // High-Ticket Deals & Profit
  HiOutlineUserGroup,              // Customer Acquisition & Community
  HiOutlineFunnel,                 // Conversion & Sales Funnel
  HiOutlineShieldCheck,            // Enterprise Security & Trust
  HiOutlineGlobeAlt,               // Global Market Expansion
  HiOutlineTrophy,                 // Market Leadership & Win Rate
  HiOutlineBolt                    // Fast Execution & Automation
]

const MOTION_CLASSES = [
  styles.motionOrbital,
  styles.motionFloatWave,
  styles.motionDiagonalGlide,
  styles.motionPulseDrift
]

/**
 * AmbientSaaSIcons
 * Generates dynamically distributed, non-overlapping floating SaaS icons
 * positioned in outer section margins with 4 distinct multi-directional motion styles.
 */
export default function AmbientSaaSIcons({
  count = 2,
  seed = 42,
  className = '',
  style = {}
}) {
  const containerRef = useRef(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    let inView = true
    const sync = () => setPaused(!inView || document.hidden)
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true
        sync()
      },
      { rootMargin: '120px 0px' }
    )
    io.observe(el)
    document.addEventListener('visibilitychange', sync)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  const icons = useMemo(() => {
    const pseudoRandom = (i, salt) => {
      const x = Math.sin((seed + 17) * 997 + i * 43 + salt * 71) * 10000
      return x - Math.floor(x)
    }

    const items = []
    const clampedCount = Math.min(count, 3) // Hard cap at 2-3 per section

    for (let i = 0; i < clampedCount; i++) {
      const IconComponent = SAAS_GROWTH_ICONS[(i + seed * 5) % SAAS_GROWTH_ICONS.length]
      const isLeft = (i + seed) % 2 === 0

      // Dynamic peripheral X placement (strictly outside central content)
      const left = isLeft
        ? 1.2 + pseudoRandom(i, 1) * 2.6   // 1.2% to 3.8% (safe outer gutter)
        : 93.5 + pseudoRandom(i, 2) * 3.6  // 93.5% to 97.1%

      // Staggered non-clustered Y placement with strict typography safe-zone
      // (Ensures left icons NEVER land in the 0%-52% hero eyebrow/heading quadrant)
      let top = 56
      if (isLeft) {
        // Left side: strictly 54% to 82% viewport height (completely clear of pills & titles)
        top = 54 + pseudoRandom(i, 3) * 28
      } else {
        // Right side: staggered vertically in outer right margin
        top = 24 + pseudoRandom(i, 4) * 54
      }

      const size = 32 + Math.floor(pseudoRandom(i, 5) * 12) // 32px to 44px
      const rotate = Math.floor(pseudoRandom(i, 6) * 30) - 15 // -15deg to +15deg
      const delay = (pseudoRandom(i, 7) * 2.8).toFixed(2)
      const duration = (5.5 + pseudoRandom(i, 8) * 3.2).toFixed(2) // 5.5s to 8.7s loop
      const opacity = (0.24 + pseudoRandom(i, 9) * 0.12).toFixed(2)

      // Assign one of 4 distinct motion styles
      const motionClass = MOTION_CLASSES[(i + seed * 3) % MOTION_CLASSES.length]

      items.push({
        id: `saas-icon-${seed}-${i}`,
        IconComponent,
        left: `${left.toFixed(1)}%`,
        top: `${top.toFixed(1)}%`,
        size,
        rotate: `${rotate}deg`,
        delay: `${delay}s`,
        duration: `${duration}s`,
        opacity,
        motionClass
      })
    }
    return items
  }, [count, seed])

  return (
    <div
      ref={containerRef}
      className={`${styles.ambientContainer} ${paused ? styles.paused : ''} ${className}`}
      style={style}
      aria-hidden="true"
    >
      {icons.map((item) => {
        const Icon = item.IconComponent
        return (
          <div
            key={item.id}
            className={`${styles.iconNode} ${item.motionClass}`}
            style={{
              left: item.left,
              top: item.top,
              opacity: item.opacity,
              animationDelay: item.delay,
              animationDuration: item.duration,
              transform: `rotate(${item.rotate})`
            }}
          >
            <div className={styles.iconHalo}>
              <Icon size={item.size} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
