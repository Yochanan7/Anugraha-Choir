import { useEffect, useLayoutEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { readLocalStorage, writeLocalStorage } from '../data/localStorage.js'

const themeKey = 'anugraha-choir.theme'
const deviceThemeQuery = '(prefers-color-scheme: dark)'

export default function ThemeToggle() {
  const [preference, setPreference] = useState(() => {
    const saved = readLocalStorage(themeKey)
    return saved === 'light' || saved === 'dark' ? saved : null
  })
  const [deviceDark, setDeviceDark] = useState(() => window.matchMedia(deviceThemeQuery).matches)
  const dark = preference ? preference === 'dark' : deviceDark

  useEffect(() => {
    const media = window.matchMedia(deviceThemeQuery)
    const update = (event) => setDeviceDark(event.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  function toggleTheme() {
    const next = dark ? 'light' : 'dark'
    setPreference(next)
    writeLocalStorage(themeKey, next)
  }

  return (
    <header className="app-header">
      <button className="control icon-control" type="button" aria-label="Dark mode" aria-pressed={dark} onClick={toggleTheme}>
        {dark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
      </button>
    </header>
  )
}
