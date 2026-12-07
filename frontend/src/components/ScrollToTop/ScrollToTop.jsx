import { useState, useEffect, useRef } from 'react'
import styles from './ScrollToTop.module.css'

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false)
  const visibleRef = useRef(false)

  useEffect(() => {
    let rafId = 0
    const check = () => {
      rafId = 0
      const next = window.scrollY > 240
      if (visibleRef.current !== next) {
        visibleRef.current = next
        setVisible(next)
      }
    }
    const handleScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(check)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    check()

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const scrollToTop = () => {
    const activeLenis = typeof window !== 'undefined' ? window.__veltaLenis : null
    if (activeLenis) {
      activeLenis.scrollTo(0)
      return
    }
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  return (
    <button
      type="button"
      className={`${styles.scrollTopBtn} ${visible ? styles.visible : ''}`}
      onClick={scrollToTop}
      aria-label="Scroll to top"
      title="Scroll to top"
    >
      <svg
        className={styles.icon}
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <line x1="12" y1="19" x2="12" y2="5" />
        <polyline points="5 12 12 5 19 12" />
      </svg>
    </button>
  )
}
