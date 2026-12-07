import { useId } from 'react'

/**
 * Custom editorial vector micro-illustrations for each Home capability card.
 * Uses CSS variables defined on .capabilitiesThumbWrap so light/dark themes stay crisp.
 */
export default function CapabilityIllustration({ type, className }) {
  const uid = useId().replace(/:/g, '')

  switch (type) {
    case 'web':
      return (
        <svg
          viewBox="0 0 170 108"
          width="170"
          height="108"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <defs>
            <linearGradient id={`web-accent-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
            <pattern id={`web-grid-${uid}`} width="12" height="12" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="0.8" fill="var(--cap-muted)" opacity="0.28" />
            </pattern>
          </defs>

          <rect width="170" height="108" fill={`url(#web-grid-${uid})`} />

          {/* Main browser window */}
          <rect
            x="16"
            y="14"
            width="132"
            height="78"
            rx="10"
            fill="var(--cap-surface)"
            stroke="var(--cap-border)"
            strokeWidth="1.2"
          />

          {/* Top browser chrome */}
          <path
            d="M16 24C16 18.477 20.477 14 26 14H138C143.523 14 148 18.477 148 24V29H16V24Z"
            fill="var(--cap-surface-2)"
          />
          <circle cx="26" cy="21.5" r="2.1" fill="#f87171" opacity="0.85" />
          <circle cx="33" cy="21.5" r="2.1" fill="#fbbf24" opacity="0.85" />
          <circle cx="40" cy="21.5" r="2.1" fill="#34d399" opacity="0.85" />
          <rect x="52" y="18.5" width="66" height="6" rx="3" fill="var(--cap-border)" />

          {/* Left sidebar column */}
          <rect x="24" y="36" width="26" height="48" rx="5" fill="var(--cap-surface-2)" />
          <rect x="29" y="42" width="16" height="3.5" rx="1.75" fill="var(--cap-accent)" opacity="0.7" />
          <rect x="29" y="49" width="13" height="3" rx="1.5" fill="var(--cap-muted)" opacity="0.45" />
          <rect x="29" y="55" width="15" height="3" rx="1.5" fill="var(--cap-muted)" opacity="0.35" />
          <rect x="29" y="61" width="11" height="3" rx="1.5" fill="var(--cap-muted)" opacity="0.35" />

          {/* Main canvas blocks */}
          <rect x="57" y="36" width="82" height="19" rx="5" fill="var(--cap-accent-soft)" />
          <rect x="63" y="41" width="38" height="4" rx="2" fill="var(--cap-accent)" />
          <rect x="63" y="48" width="24" height="3" rx="1.5" fill="var(--cap-muted)" opacity="0.55" />

          <rect x="57" y="60" width="38" height="24" rx="5" fill="var(--cap-surface-2)" />
          <rect x="63" y="66" width="18" height="3.5" rx="1.75" fill="var(--cap-ink)" opacity="0.55" />
          <rect x="63" y="73" width="26" height="3" rx="1.5" fill="var(--cap-muted)" opacity="0.45" />

          <rect x="100" y="60" width="39" height="24" rx="5" fill="var(--cap-surface-2)" />

          {/* Floating code tag badge */}
          <rect
            x="108"
            y="68"
            width="48"
            height="26"
            rx="8"
            fill={`url(#web-accent-${uid})`}
          />
          <path
            d="M124.5 76.5L119.5 81L124.5 85.5M139.5 76.5L144.5 81L139.5 85.5M134 74.5L130 87.5"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )

    case 'app':
      return (
        <svg
          viewBox="0 0 170 108"
          width="170"
          height="108"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <defs>
            <linearGradient id={`app-hero-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#0ea5e9" />
            </linearGradient>
          </defs>

          {/* Soft ambient rings */}
          <circle cx="85" cy="54" r="44" fill="var(--cap-accent-soft)" opacity="0.55" />
          <circle cx="85" cy="54" r="30" stroke="var(--cap-accent)" strokeWidth="1" strokeDasharray="3 3" opacity="0.35" />

          {/* Back secondary UI screen card */}
          <rect
            x="24"
            y="28"
            width="42"
            height="62"
            rx="8"
            fill="var(--cap-surface)"
            stroke="var(--cap-border)"
            strokeWidth="1.2"
          />
          <rect x="30" y="36" width="20" height="4" rx="2" fill="var(--cap-muted)" opacity="0.5" />
          <rect x="30" y="45" width="28" height="14" rx="4" fill="var(--cap-surface-2)" />
          <rect x="30" y="64" width="24" height="3.5" rx="1.75" fill="var(--cap-muted)" opacity="0.4" />
          <rect x="30" y="71" width="18" height="3.5" rx="1.75" fill="var(--cap-muted)" opacity="0.3" />

          {/* Primary smartphone shell */}
          <rect
            x="56"
            y="10"
            width="58"
            height="88"
            rx="12"
            fill="var(--cap-surface)"
            stroke="var(--cap-ink)"
            strokeOpacity="0.22"
            strokeWidth="1.6"
          />
          {/* Dynamic island */}
          <rect x="76" y="15" width="18" height="4" rx="2" fill="var(--cap-ink)" opacity="0.7" />

          {/* App hero gradient tile */}
          <rect x="63" y="24" width="44" height="24" rx="6" fill={`url(#app-hero-${uid})`} />
          <rect x="69" y="30" width="20" height="3.5" rx="1.75" fill="#ffffff" opacity="0.95" />
          <rect x="69" y="37" width="30" height="3" rx="1.5" fill="#ffffff" opacity="0.65" />

          {/* App quick metric cards */}
          <rect x="63" y="53" width="20" height="20" rx="5" fill="var(--cap-surface-2)" />
          <circle cx="73" cy="60" r="3" fill="var(--cap-accent)" opacity="0.8" />
          <rect x="67" y="66" width="12" height="2.5" rx="1.25" fill="var(--cap-muted)" opacity="0.55" />

          <rect x="87" y="53" width="20" height="20" rx="5" fill="var(--cap-surface-2)" />
          <rect x="91" y="58" width="12" height="3.5" rx="1.75" fill="var(--cap-emerald)" opacity="0.85" />
          <rect x="91" y="65" width="10" height="2.5" rx="1.25" fill="var(--cap-muted)" opacity="0.55" />

          {/* Bottom nav dock */}
          <rect x="63" y="80" width="44" height="10" rx="4" fill="var(--cap-surface-2)" />
          <circle cx="73" cy="85" r="2.2" fill="var(--cap-accent)" />
          <circle cx="85" cy="85" r="2.2" fill="var(--cap-muted)" opacity="0.5" />
          <circle cx="97" cy="85" r="2.2" fill="var(--cap-muted)" opacity="0.5" />

          {/* Floating push notification pill */}
          <rect
            x="96"
            y="24"
            width="58"
            height="24"
            rx="8"
            fill="var(--cap-surface)"
            stroke="var(--cap-border)"
            strokeWidth="1.2"
          />
          <circle cx="107" cy="36" r="4" fill="var(--cap-emerald)" opacity="0.2" />
          <circle cx="107" cy="36" r="2" fill="var(--cap-emerald)" />
          <rect x="115" y="31.5" width="30" height="3.5" rx="1.75" fill="var(--cap-ink)" opacity="0.75" />
          <rect x="115" y="38" width="20" height="2.5" rx="1.25" fill="var(--cap-muted)" opacity="0.55" />
        </svg>
      )

    case 'auto':
      return (
        <svg
          viewBox="0 0 170 108"
          width="170"
          height="108"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <defs>
            <linearGradient id={`auto-core-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#dfa840" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>

          {/* Flow connector splines */}
          <path
            d="M48 36H60C64 36 64 54 68 54"
            stroke="var(--cap-accent)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M102 54C108 54 110 29 120 29"
            stroke="var(--cap-accent)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M102 54C108 54 110 79 120 79"
            stroke="var(--cap-emerald)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M48 76H60C64 76 64 59 68 59"
            stroke="var(--cap-muted)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />

          {/* Junction pulse dots */}
          <circle cx="62" cy="45" r="2.4" fill="var(--cap-accent)" />
          <circle cx="111" cy="41" r="2.4" fill="var(--cap-accent)" />
          <circle cx="111" cy="67" r="2.4" fill="var(--cap-emerald)" />

          {/* Left trigger node 1 */}
          <rect
            x="16"
            y="22"
            width="34"
            height="28"
            rx="8"
            fill="var(--cap-surface)"
            stroke="var(--cap-border)"
            strokeWidth="1.2"
          />
          <path
            d="M34.5 29.5L29 37H33.5L32.5 42.5L38 35H33.5L34.5 29.5Z"
            fill="var(--cap-accent)"
          />

          {/* Left trigger node 2 */}
          <rect
            x="16"
            y="62"
            width="34"
            height="26"
            rx="8"
            fill="var(--cap-surface)"
            stroke="var(--cap-border)"
            strokeWidth="1.2"
          />
          <rect x="24" y="71" width="18" height="3.2" rx="1.6" fill="var(--cap-muted)" opacity="0.6" />
          <rect x="24" y="77" width="12" height="3.2" rx="1.6" fill="var(--cap-muted)" opacity="0.4" />

          {/* Center AI orchestration core */}
          <rect
            x="66"
            y="37"
            width="38"
            height="34"
            rx="10"
            fill="var(--cap-surface)"
            stroke="var(--cap-gold)"
            strokeWidth="1.6"
          />
          <circle cx="85" cy="54" r="10" fill={`url(#auto-core-${uid})`} opacity="0.18" />
          <circle cx="85" cy="54" r="5" fill={`url(#auto-core-${uid})`} />

          {/* Top output CRM node */}
          <rect
            x="119"
            y="16"
            width="36"
            height="26"
            rx="8"
            fill="var(--cap-surface)"
            stroke="var(--cap-border)"
            strokeWidth="1.2"
          />
          <circle cx="129" cy="29" r="3" fill="var(--cap-accent)" />
          <rect x="135" y="27.5" width="13" height="3" rx="1.5" fill="var(--cap-ink)" opacity="0.6" />

          {/* Bottom verified webhook node */}
          <rect
            x="119"
            y="66"
            width="36"
            height="26"
            rx="8"
            fill="var(--cap-surface)"
            stroke="var(--cap-border)"
            strokeWidth="1.2"
          />
          <path
            d="M128 79L132 82.5L139 75.5"
            stroke="var(--cap-emerald)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="143" y="77.5" width="7" height="3" rx="1.5" fill="var(--cap-muted)" opacity="0.55" />
        </svg>
      )

    case 'seo':
      return (
        <svg
          viewBox="0 0 170 108"
          width="170"
          height="108"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <defs>
            <linearGradient id={`seo-area-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Search card */}
          <rect
            x="16"
            y="14"
            width="138"
            height="80"
            rx="11"
            fill="var(--cap-surface)"
            stroke="var(--cap-border)"
            strokeWidth="1.2"
          />

          {/* Search input bar */}
          <rect x="24" y="22" width="122" height="18" rx="9" fill="var(--cap-surface-2)" />
          <circle cx="34" cy="31" r="4" stroke="var(--cap-accent)" strokeWidth="1.6" />
          <line x1="37" y1="34" x2="40" y2="37" stroke="var(--cap-accent)" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="45" y="29" width="44" height="4" rx="2" fill="var(--cap-ink)" opacity="0.65" />

          {/* Rank #1 pill */}
          <rect x="114" y="25" width="26" height="12" rx="6" fill="var(--cap-emerald)" opacity="0.18" />
          <text
            x="127"
            y="33.5"
            textAnchor="middle"
            fontSize="7.5"
            fontWeight="700"
            fill="var(--cap-emerald)"
            fontFamily="system-ui, sans-serif"
          >
            #1
          </text>

          {/* Rising traffic graph */}
          <path
            d="M28 80C44 79 56 68 72 64C88 60 100 54 114 48C124 44 134 45 142 42V82H28V80Z"
            fill={`url(#seo-area-${uid})`}
          />
          <path
            d="M28 80C44 79 56 68 72 64C88 60 100 54 114 48C124 44 134 45 142 42"
            stroke="var(--cap-emerald)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="142" cy="42" r="4" fill="var(--cap-surface)" stroke="var(--cap-emerald)" strokeWidth="2.2" />

          {/* GBP 5-star indicator dots */}
          <g fill="var(--cap-gold)">
            <circle cx="32" cy="51" r="2.2" />
            <circle cx="39" cy="51" r="2.2" />
            <circle cx="46" cy="51" r="2.2" />
            <circle cx="53" cy="51" r="2.2" />
            <circle cx="60" cy="51" r="2.2" />
          </g>
        </svg>
      )

    case 'social':
      return (
        <svg
          viewBox="0 0 170 108"
          width="170"
          height="108"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <defs>
            <linearGradient id={`social-reel-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id={`social-play-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#dfa840" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>

          {/* Back studio reel 9:16 card */}
          <rect
            x="22"
            y="12"
            width="52"
            height="84"
            rx="10"
            fill={`url(#social-reel-${uid})`}
          />
          <rect x="28" y="18" width="18" height="4" rx="2" fill="#ffffff" opacity="0.3" />
          <circle cx="48" cy="52" r="12" fill="#ffffff" opacity="0.14" />
          <path d="M45 46.5L55 52L45 57.5V46.5Z" fill={`url(#social-play-${uid})`} />
          <rect x="28" y="84" width="40" height="3" rx="1.5" fill="#ffffff" opacity="0.2" />
          <rect x="28" y="84" width="26" height="3" rx="1.5" fill="var(--cap-gold)" />

          {/* Overlapping studio waveform / telemetry card */}
          <rect
            x="68"
            y="24"
            width="80"
            height="60"
            rx="10"
            fill="var(--cap-surface)"
            stroke="var(--cap-border)"
            strokeWidth="1.2"
          />

          {/* Waveform bars */}
          <rect x="78" y="47" width="4" height="16" rx="2" fill="var(--cap-accent)" opacity="0.45" />
          <rect x="85" y="40" width="4" height="23" rx="2" fill="var(--cap-accent)" opacity="0.75" />
          <rect x="92" y="34" width="4" height="29" rx="2" fill="var(--cap-accent)" />
          <rect x="99" y="43" width="4" height="20" rx="2" fill="var(--cap-gold)" />
          <rect x="106" y="37" width="4" height="26" rx="2" fill="var(--cap-accent)" opacity="0.85" />
          <rect x="113" y="45" width="4" height="18" rx="2" fill="var(--cap-accent)" opacity="0.6" />
          <rect x="120" y="49" width="4" height="14" rx="2" fill="var(--cap-muted)" opacity="0.45" />

          {/* Heart/reach chip */}
          <circle cx="135" cy="39" r="5" fill="#fb7185" opacity="0.2" />
          <path
            d="M135 41.6L132.3 39.1C131.6 38.4 131.6 37.3 132.3 36.7C133 36.1 134.1 36.1 134.8 36.8L135 37L135.2 36.8C135.9 36.1 137 36.1 137.7 36.7C138.4 37.3 138.4 38.4 137.7 39.1L135 41.6Z"
            fill="#f43f5e"
          />

          {/* Caption timeline bars */}
          <rect x="78" y="70" width="38" height="3.5" rx="1.75" fill="var(--cap-ink)" opacity="0.6" />
          <rect x="120" y="70" width="18" height="3.5" rx="1.75" fill="var(--cap-gold)" opacity="0.8" />
        </svg>
      )

    case 'ads':
      return (
        <svg
          viewBox="0 0 170 108"
          width="170"
          height="108"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <defs>
            <linearGradient id={`ads-bar-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#60a5fa" />
            </linearGradient>
          </defs>

          <rect
            x="16"
            y="14"
            width="138"
            height="80"
            rx="11"
            fill="var(--cap-surface)"
            stroke="var(--cap-border)"
            strokeWidth="1.2"
          />

          {/* Top KPI pill */}
          <rect x="26" y="23" width="52" height="14" rx="7" fill="var(--cap-accent-soft)" />
          <circle cx="34" cy="30" r="2.5" fill="var(--cap-emerald)" />
          <rect x="41" y="28.2" width="29" height="3.6" rx="1.8" fill="var(--cap-accent)" />

          {/* Precision target crosshair top-right */}
          <circle cx="131" cy="33" r="11" stroke="var(--cap-gold)" strokeWidth="1.4" opacity="0.55" />
          <circle cx="131" cy="33" r="6" stroke="var(--cap-gold)" strokeWidth="1.4" />
          <circle cx="131" cy="33" r="2.2" fill="var(--cap-gold)" />

          {/* Ascending ROI columns */}
          <rect x="28" y="66" width="14" height="18" rx="4" fill="var(--cap-surface-2)" />
          <rect x="48" y="57" width="14" height="27" rx="4" fill="var(--cap-accent-soft)" />
          <rect x="68" y="47" width="14" height="37" rx="4" fill={`url(#ads-bar-${uid})`} opacity="0.72" />
          <rect x="88" y="36" width="14" height="48" rx="4" fill={`url(#ads-bar-${uid})`} />

          {/* Growth trajectory arrow */}
          <path
            d="M32 60L55 49L75 40L106 27"
            stroke="var(--cap-gold)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M99 26.5L107.5 26.5L104.5 34.5"
            stroke="var(--cap-gold)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Conversion summary lines bottom right */}
          <rect x="112" y="62" width="30" height="4" rx="2" fill="var(--cap-ink)" opacity="0.65" />
          <rect x="112" y="70" width="22" height="3" rx="1.5" fill="var(--cap-emerald)" opacity="0.85" />
          <rect x="112" y="77" width="26" height="3" rx="1.5" fill="var(--cap-muted)" opacity="0.45" />
        </svg>
      )

    default:
      return null
  }
}
