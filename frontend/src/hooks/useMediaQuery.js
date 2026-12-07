import { useState, useEffect } from 'react'

/**
 * Subscribe cleanly to a CSS media query on the client with SSR-safe initial state.
 */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(query).matches
      : false
  )

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined
    }

    const mq = window.matchMedia(query)
    setMatches(mq.matches)

    const handleChange = (event) => setMatches(event.matches)
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', handleChange)
      return () => mq.removeEventListener('change', handleChange)
    }

    mq.addListener(handleChange)
    return () => mq.removeListener(handleChange)
  }, [query])

  return matches
}
