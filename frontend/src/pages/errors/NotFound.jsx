import { Link } from 'react-router-dom'
import styles from './ErrorPages.module.css'

export default function NotFound() {
  return (
    <div className={styles.errorContainer}>
      <p className={styles.errorCode}>404</p>
      <h1 className={styles.errorTitle}>Page not found</h1>
      <p className={styles.errorDesc}>
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <div className={styles.errorActions}>
        <Link to="/" className="btn btn-primary">
          Back to home
        </Link>
      </div>
    </div>
  )
}
