import { useCallback, useEffect, useState } from 'react'

export type Theme = 'dark' | 'light'

/** Same key the inline script in index.html reads before first paint. */
export const THEME_STORAGE_KEY = 'sapaguard-theme'

function readStoredTheme(): Theme {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark' // storage can throw in locked-down browsers; dark is the default anyway
  }
}

/** Dark-first theme, persisted in localStorage and applied as a class on <html>. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readStoredTheme)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Not saving the preference is fine.
    }
  }, [theme])

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [])

  return { theme, toggleTheme }
}
