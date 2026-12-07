import { useEffect } from 'react'

/** Ctrl/Cmd+K toggles the command palette; `/` focuses the search box (unless typing in a field). */
export function useAdminShortcuts({ onTogglePalette, searchInputRef }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        onTogglePalette()
        return
      }
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return
      const tag = e.target?.tagName?.toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return
      if (searchInputRef.current) {
        e.preventDefault()
        searchInputRef.current.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onTogglePalette, searchInputRef])
}
