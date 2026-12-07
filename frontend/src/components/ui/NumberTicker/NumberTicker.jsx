import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'framer-motion'

/**
 * Magic UI-style scroll-triggered number ticker that counts smoothly once visible.
 */
export default function NumberTicker({
  value,
  from = 0,
  prefix = '',
  suffix = '',
  duration = 1.15,
  className = '',
}) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const reduceMotion = useReducedMotion()
  const [display, setDisplay] = useState(() => (reduceMotion ? value : from))

  useEffect(() => {
    if (reduceMotion) {
      setDisplay(value)
      return undefined
    }
    if (!inView) return undefined

    const controls = animate(from, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplay(Math.round(latest))
      },
    })

    return () => controls.stop()
  }, [duration, from, inView, reduceMotion, value])

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {prefix}
      {display}
      {suffix}
    </span>
  )
}
