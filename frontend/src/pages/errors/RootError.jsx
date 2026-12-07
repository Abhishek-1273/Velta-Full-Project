import { useRouteError, isRouteErrorResponse, Link } from 'react-router-dom'
import styles from './ErrorPages.module.css'

export default function RootError() {
  const error = useRouteError()

  let title = 'Something went wrong'
  let message = 'An unexpected error occurred. Please try refreshing the page.'
  let status = null

  if (isRouteErrorResponse(error)) {
    status = error.status
    if (error.status === 404) {
      title = 'Page not found'
      message = "The page you're looking for doesn't exist."
    } else if (error.status === 401) {
      title = 'Not authorised'
      message = 'Please sign in to access this page.'
    } else if (error.status === 403) {
      title = 'Access denied'
      message = "You don't have permission to view this page."
    } else if (error.status >= 500) {
      title = 'Server error'
      message = 'Our servers ran into a problem. Please try again in a moment.'
    }
  } else if (error instanceof Error) {
    message = error.message
  }

  return (
    <div className={styles.errorContainer}>
      {status && <p className={styles.errorCode}>{status}</p>}
      <h1 className={styles.errorTitle}>{title}</h1>
      <p className={styles.errorDesc}>{message}</p>
      <div className={styles.errorActions}>
        <button
          onClick={() => window.location.reload()}
          className="btn btn-outline"
        >
          Try again
        </button>
        <Link to="/" className="btn btn-primary">
          Go home
        </Link>
      </div>
    </div>
  )
}
