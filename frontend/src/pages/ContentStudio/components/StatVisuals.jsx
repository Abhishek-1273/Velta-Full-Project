import { useState, useEffect, useId } from 'react'
import styles from '../ContentStudio.module.css'

export function AnimatedStatNumber({ target, format, finalLabel, run, delayMs = 0 }) {
  const [display, setDisplay] = useState(finalLabel)

  useEffect(() => {
    if (!run) return undefined
    const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setDisplay(finalLabel)
      return undefined
    }

    let rafId = 0
    const timeoutId = window.setTimeout(() => {
      const duration = 1250
      const startTime = performance.now()

      const step = (now) => {
        const progress = Math.min(1, (now - startTime) / duration)
        const eased = 1 - Math.pow(1 - progress, 3)
        setDisplay(progress >= 1 ? finalLabel : format(target * eased))
        if (progress < 1) {
          rafId = window.requestAnimationFrame(step)
        }
      }

      setDisplay(format(0))
      rafId = window.requestAnimationFrame(step)
    }, delayMs)

    return () => {
      window.clearTimeout(timeoutId)
      window.cancelAnimationFrame(rafId)
    }
  }, [run, target, format, finalLabel, delayMs])

  return (
    <span className={styles.statNumberWrap}>
      <span className={styles.statSizer} aria-hidden="true">{finalLabel}</span>
      <strong className={`${styles.proofStatValue} ${styles.statLive}`}>{display}</strong>
    </span>
  )
}

export function StatTrendGraph({ values }) {
  const gradId = useId()
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const points = values.map((value, index) => [
    values.length > 1 ? (index / (values.length - 1)) * 100 : 100,
    36 - ((value - min) / span) * 30,
  ])

  const line = points.reduce((acc, [x, y], idx) => {
    if (idx === 0) return `M${x.toFixed(2)} ${y.toFixed(2)}`
    const [prevX, prevY] = points[idx - 1]
    const cx = ((prevX + x) / 2).toFixed(2)
    return `${acc} Q${cx} ${prevY.toFixed(2)}, ${cx} ${((prevY + y) / 2).toFixed(2)} T${x.toFixed(2)} ${y.toFixed(2)}`
  }, '')
  const [endX, endY] = points[points.length - 1]

  return (
    <div className={styles.statTrend}>
      <svg className={styles.statDrawSvg} viewBox="0 0 100 40" preserveAspectRatio="none">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.26" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className={styles.statTrendArea} d={`${line} L100 40 L0 40 Z`} fill={`url(#${gradId})`} />
        <path className={styles.statTrendLine} d={line} vectorEffect="non-scaling-stroke" />
      </svg>
      <span
        className={styles.statEndDot}
        style={{ left: `${endX}%`, top: `${(endY / 40) * 100}%` }}
      />
    </div>
  )
}

export function StatBarsGraph({ bins, activeFrom }) {
  const peak = Math.max(...bins) || 1
  return (
    <div className={styles.statBars}>
      {bins.map((val, idx) => (
        <span
          key={idx}
          className={styles.statBar}
          data-ink={idx >= activeFrom ? '' : undefined}
          style={{ '--j': idx / bins.length, '--h': Math.max(0.12, val / peak) }}
        />
      ))}
    </div>
  )
}

export function StatUptimeGraph({ heights }) {
  return (
    <div className={`${styles.statBars} ${styles.statBarsDense}`}>
      {heights.map((h, idx) => (
        <span
          key={idx}
          className={styles.statBar}
          data-ink={h >= 0.85 ? '' : undefined}
          style={{ '--j': idx / heights.length, '--h': h }}
        />
      ))}
    </div>
  )
}

export function StatVisual({ visual }) {
  switch (visual.kind) {
    case 'trend':
      return <StatTrendGraph values={visual.values} />
    case 'bars':
      return <StatBarsGraph bins={visual.bins} activeFrom={visual.activeFrom} />
    case 'uptime':
      return <StatUptimeGraph heights={visual.heights} />
    default:
      return null
  }
}
