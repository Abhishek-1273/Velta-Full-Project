import { useRef } from 'react'
import { m as motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import styles from './TiltedPhoneFrame.module.css'

/**
 * ReactBits-inspired 3D perspective tilt wrapper for phone mockups with
 * pointer-following specular sheen and reduced-motion compliance.
 */
export default function TiltedPhoneFrame({ children, className = '', maxTilt = 7 }) {
  const wrapRef = useRef(null)
  const reduceMotion = useReducedMotion()

  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const sheenOpacity = useMotionValue(0)

  const smoothX = useSpring(mx, { stiffness: 260, damping: 24 })
  const smoothY = useSpring(my, { stiffness: 260, damping: 24 })
  const smoothSheen = useSpring(sheenOpacity, { stiffness: 260, damping: 26 })

  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt])
  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt])
  const sheenBg = useTransform(
    [smoothX, smoothY],
    ([x, y]) =>
      `radial-gradient(240px circle at ${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%, rgba(255, 255, 255, 0.22), transparent 68%)`
  )

  const handlePointerMove = (e) => {
    if (reduceMotion || !wrapRef.current || e.pointerType === 'touch') return
    const rect = wrapRef.current.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    mx.set(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)))
    my.set(Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)))
    sheenOpacity.set(1)
  }

  const handlePointerLeave = () => {
    mx.set(0.5)
    my.set(0.5)
    sheenOpacity.set(0)
  }

  return (
    <div
      ref={wrapRef}
      className={`${styles.perspectiveWrap} ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <motion.div
        className={styles.tiltInner}
        style={reduceMotion ? undefined : { rotateX, rotateY }}
      >
        {children}
        {!reduceMotion && (
          <motion.div
            aria-hidden="true"
            className={styles.sheenOverlay}
            style={{ opacity: smoothSheen, background: sheenBg }}
          />
        )}
      </motion.div>
    </div>
  )
}
