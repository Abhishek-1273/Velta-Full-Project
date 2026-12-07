import styles from '../KinProperty.module.css'

// Decorative product demo: hidden from assistive tech (its buttons are not focusable)
export default function PhoneMockup({ className = '', children }) {
  return (
    <div className={`${styles.s24UltraDevice} ${className}`} aria-hidden="true">
      {/* S24 Ultra Centered Punch-Hole Camera */}
      <div className={styles.s24PunchHole} />
      {children}
    </div>
  )
}
