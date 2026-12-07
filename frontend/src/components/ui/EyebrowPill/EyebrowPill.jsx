import PropTypes from 'prop-types'
import styles from './EyebrowPill.module.css'

/**
 * Standardized VeltaZ Eyebrow Pill Component
 * Ensures 100% visual and interactive consistency across all pages.
 */
export default function EyebrowPill({
  text,
  dot = true,
  pulse = true,
  variant = 'blue',
  className = '',
  children,
  ...props
}) {
  const content = children || text || ''

  return (
    <div
      className={`${styles.eyebrow} ${styles[variant] || styles.blue} ${className}`}
      {...props}
    >
      {dot && (
        <span
          className={`${styles.dot} ${pulse ? styles.pulse : ''}`}
          aria-hidden="true"
        />
      )}
      <span>{typeof content === 'string' ? content.toUpperCase() : content}</span>
    </div>
  )
}

EyebrowPill.propTypes = {
  text: PropTypes.string,
  dot: PropTypes.bool,
  pulse: PropTypes.bool,
  variant: PropTypes.oneOf(['blue', 'neutral', 'cyan', 'purple', 'rose', 'emerald', 'amber']),
  className: PropTypes.string,
  children: PropTypes.node,
}
