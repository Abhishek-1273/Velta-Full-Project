import { useRef, useId } from 'react'
import { m as motion, useInView, useScroll, useTransform, useSpring } from 'framer-motion'
import { FaCheck } from 'react-icons/fa'
import styles from '../ContentStudio.module.css'

export function ScrollBentoCard({ srv, idx, isCardHovered, setHoveredService, reduceMotion }) {
  const cardRef = useRef(null)
  const isInView = useInView(cardRef, { amount: 0.1 })
  const Icon = srv.icon
  const isLeft = idx % 2 === 0

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start 98%', 'start 74%'],
  })

  const rawX = useTransform(scrollYProgress, [0, 1], [isLeft ? -56 : 56, 0])
  const x = useSpring(rawX, { stiffness: 240, damping: 28, mass: 0.6 })
  const opacity = useTransform(scrollYProgress, [0, 0.45, 1], [0.25, 0.9, 1])
  const scale = useTransform(scrollYProgress, [0, 1], [0.96, 1])

  return (
    <motion.article
      ref={cardRef}
      className={`${styles.serviceCard} ${styles[srv.spanClass]}`}
      style={reduceMotion ? undefined : { x, opacity, scale }}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      onMouseEnter={() => setHoveredService(srv.num)}
      onMouseLeave={() => setHoveredService(null)}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
        e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
      }}
    >
      <div className={styles.serviceTop}>
        <div className={styles.serviceTopLeft}>
          <span className={styles.serviceIconBox}>
            <Icon size={15} />
          </span>
          <span className={styles.serviceTag}>{srv.tag}</span>
        </div>
        <span className={styles.serviceNum}>{srv.num}</span>
      </div>

      <div className={styles.serviceCopy}>
        <h3>{srv.title}</h3>
        <p>{srv.desc}</p>
      </div>

      <ServiceBentoPreview
        num={srv.num}
        isHovered={isCardHovered}
        isInView={isInView}
        reduceMotion={reduceMotion}
      />
    </motion.article>
  )
}

export function ServiceBentoPreview({ num, isHovered, isInView = true, reduceMotion }) {
  const retGradId = useId()

  if (num === '01') {
    return (
      <div className={styles.bentoTimelineBox} aria-hidden="true">
        <div className={styles.bentoTimelineTop}>
          <span className={styles.bentoLiveTag}>
            <i />
            <span>9:16 MASTER CUT</span>
          </span>
          <span className={styles.bentoTimecode}>00:00 &rarr; 00:38</span>
        </div>
        <div className={styles.bentoTracksWrap}>
          <motion.span
            className={styles.bentoPlayhead}
            animate={
              reduceMotion || !isInView
                ? undefined
                : { left: ['12%', '94%', '12%'] }
            }
            transition={{
              duration: isHovered ? 2.4 : 4.8,
              ease: 'easeInOut',
              repeat: Infinity,
            }}
          />
          <div className={styles.bentoTrackRow}>
            <span className={styles.trackLabel}>HOOK</span>
            <span className={`${styles.trackClip} ${styles.trackClipAmber}`} style={{ width: '32%' }}>3s Opener</span>
            <span className={styles.trackClip} style={{ width: '64%' }}>A-Roll + Zoom Cuts</span>
          </div>
          <div className={styles.bentoTrackRow}>
            <span className={styles.trackLabel}>SUBS</span>
            <span className={styles.trackClip} style={{ width: '48%' }}>Kinetic Typography</span>
            <span className={`${styles.trackClip} ${styles.trackClipAmber}`} style={{ width: '46%' }}>SFX &amp; CTA</span>
          </div>
        </div>
      </div>
    )
  }

  if (num === '02') {
    return (
      <div className={styles.bentoRetentionBox} aria-hidden="true">
        <div className={styles.bentoRetHead}>
          <span className={styles.bentoRetScore}>88% 3s Hold</span>
          <div className={styles.bentoTagRow}>
            <span>Hook Script</span>
            <span>Local Offer</span>
          </div>
        </div>
        <svg className={styles.bentoRetSvg} viewBox="0 0 220 56" preserveAspectRatio="none">
          <defs>
            <linearGradient id={retGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#dfa840" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#dfa840" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 44 C 28 42, 42 14, 72 16 C 102 18, 126 24, 158 12 C 182 4, 200 8, 220 6 L 220 56 L 0 56 Z"
            fill={`url(#${retGradId})`}
          />
          <motion.path
            d="M0 44 C 28 42, 42 14, 72 16 C 102 18, 126 24, 158 12 C 182 4, 200 8, 220 6"
            fill="none"
            stroke="#dfa840"
            strokeWidth="2.2"
            strokeLinecap="round"
            initial={reduceMotion ? false : { pathLength: 0.45, opacity: 0.7 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.circle
            cx="215"
            cy="6"
            r="3.5"
            fill="#dfa840"
            animate={reduceMotion || !isInView ? undefined : { scale: isHovered ? [1, 1.45, 1] : [1, 1.25, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
      </div>
    )
  }

  if (num === '03') {
    const slides = [
      { id: '01', label: 'Cover Hook', rot: isHovered ? -6 : -3, x: isHovered ? -96 : -86, y: isHovered ? 3 : 2 },
      { id: '02', label: 'Value Frame', rot: 0, x: 0, y: isHovered ? -5 : 0 },
      { id: '03', label: 'DM CTA', rot: isHovered ? 6 : 3, x: isHovered ? 96 : 86, y: isHovered ? 3 : 2 },
    ]
    return (
      <div className={styles.bentoCarouselBox} aria-hidden="true">
        <div className={styles.bentoSlideDeck}>
          {slides.map((s, idx) => (
            <motion.div
              key={s.id}
              className={`${styles.bentoMiniSlide} ${idx === 1 ? styles.bentoMiniSlideCenter : ''}`}
              animate={{ rotate: s.rot, x: s.x, y: s.y, scale: idx === 1 && isHovered ? 1.05 : 1 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 320, damping: 20 }
              }
            >
              <span className={styles.slideIdx}>{s.id}</span>
              <span className={styles.slideBar} />
              <span className={styles.slideLabel}>{s.label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className={styles.bentoProfileBox} aria-hidden="true">
      <div className={styles.bentoProfileBar}>
        <div className={styles.bentoAvatar}>VZ</div>
        <div className={styles.bentoProfileMeta}>
          <strong>@yourbrand.studio</strong>
          <span>Lead-Ready Bio &amp; Direct WhatsApp Link</span>
        </div>
        <span className={styles.bentoVerifiedPill}>Optimized</span>
      </div>
      <div className={styles.bentoBioChecks}>
        {['Clear Value Bio', 'WhatsApp Route', 'Story Highlights'].map((chip) => (
          <span key={chip} className={styles.bentoBioChip}>
            <FaCheck size={8} />
            <span>{chip}</span>
          </span>
        ))}
      </div>
    </div>
  )
}
