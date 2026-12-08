import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import ThemeToggle from './ThemeToggle.jsx'
import '../styles/library.css'

function LibraryMenu() {
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)

  return (
    <div className="library-menu" onKeyDown={(event) => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        toggle.current?.focus()
      }
    }}>
      <button
        ref={toggle}
        className="control icon-control"
        type="button"
        aria-label="Song library menu"
        aria-expanded={open}
        aria-controls="song-library-menu"
        onClick={() => setOpen(!open)}
      >
        <Menu size={22} aria-hidden="true" />
      </button>
      <nav id="song-library-menu" aria-label="Song library" hidden={!open}>
        <Link to="/songs">All Songs</Link>
        <Link to="/songs/mine">My Songs</Link>
      </nav>
    </div>
  )
}

export default function AppHeader() {
  const { pathname } = useLocation()
  return (
    <header className="app-header">
      {pathname === '/' && <LibraryMenu />}
      <ThemeToggle />
    </header>
  )
}
