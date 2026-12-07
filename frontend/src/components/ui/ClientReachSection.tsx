import { useMemo, useState } from 'react'
import EyebrowPill from './EyebrowPill/EyebrowPill.jsx'
import { CobeGlobe, type GlobeArc, type GlobeMarker } from './CobeGlobe'
import { useTheme } from '../../context/ThemeContext.jsx'
import styles from './ClientReachSection.module.css'

const NO_ARCS: GlobeArc[] = []

const CLIENT_FOCUS = [
  {
    num: '01',
    title: 'NEW VENTURES',
    info: 'Clean business websites, sharp brand setup, and Google search foundations built to help new teams launch fast.',
  },
  {
    num: '02',
    title: 'GROWING TEAMS',
    info: 'WhatsApp enquiry capture and simple CRM workflows that stop leads getting lost across personal phones and spreadsheets.',
  },
  {
    num: '03',
    title: 'CUSTOM FIRMS',
    info: 'Dedicated property portals, booking platforms, and internal case tools shaped specifically around your daily workflow.',
  },
] as const

const PUNE_ONLY_MARKER: GlobeMarker[] = [
  { id: 'pune', location: [18.5204, 73.8567], label: 'Pune, India' },
]

export default function ClientReachSection() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [activeNum, setActiveNum] = useState<string | null>('01')

  const globeColors = useMemo(
    () =>
      isDark
        ? {
            dark: 1,
            baseColor: [0.14, 0.17, 0.24] as [number, number, number],
            glowColor: [0.08, 0.14, 0.28] as [number, number, number],
            markerColor: [0.38, 0.65, 0.98] as [number, number, number],
            arcColor: [0.38, 0.65, 0.98] as [number, number, number],
            mapBrightness: 6,
          }
        : {
            dark: 0,
            baseColor: [1, 1, 1] as [number, number, number],
            glowColor: [0.92, 0.94, 0.98] as [number, number, number],
            markerColor: [0.15, 0.39, 0.92] as [number, number, number],
            arcColor: [0.23, 0.51, 0.96] as [number, number, number],
            mapBrightness: 9,
          },
    [isDark],
  )

  return (
    <section className={styles.section}>
      <div className="container">
        <div className={styles.layout}>
          {/* Left: Compact Uppercase Click-to-Expand List */}
          <div className={styles.leftColumn}>
            <EyebrowPill variant="neutral" dot={false} pulse={false} text="WHERE WE WORK">
              WHERE WE WORK
            </EyebrowPill>

            <h2 className={styles.heading}>
              Based in Pune.<br />
              Available Worldwide.
            </h2>

            <p className={styles.subcopy}>
              Work directly with our builders — in Pune or remotely anywhere.
            </p>

            <div className={styles.compactList}>
              {CLIENT_FOCUS.map((item) => {
                const isOpen = activeNum === item.num
                return (
                  <button
                    key={item.num}
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setActiveNum((prev) => (prev === item.num ? null : item.num))}
                    className={`${styles.compactRow} ${isOpen ? styles.compactRowOpen : ''}`}
                  >
                    <div className={styles.rowHeader}>
                      <div className={styles.rowLeft}>
                        <span className={styles.rowNum}>{item.num}</span>
                        <span className={styles.rowTitle}>{item.title}</span>
                      </div>
                      <span className={styles.rowToggle} aria-hidden="true">
                        {isOpen ? '−' : '+'}
                      </span>
                    </div>

                    <div className={styles.rowCollapse}>
                      <div className={styles.rowCollapseInner}>
                        <p className={styles.rowInfo}>{item.info}</p>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Right: Pure Background-Free Cobe 3D Globe (Pune Marker Only) */}
          <div className={styles.rightColumn}>
            <CobeGlobe
              markers={PUNE_ONLY_MARKER}
              arcs={NO_ARCS}
              markerSize={0.045}
              className={styles.globeStage}
              dark={globeColors.dark}
              baseColor={globeColors.baseColor}
              glowColor={globeColors.glowColor}
              markerColor={globeColors.markerColor}
              arcColor={globeColors.arcColor}
              mapBrightness={globeColors.mapBrightness}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
