import { useLayoutEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

export default function RouteFocus() {
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)

  useLayoutEffect(() => {
    if (previousPath.current === pathname) return

    previousPath.current = pathname
    window.scrollTo(0, 0)
    document.querySelector('main h1')?.focus({ preventScroll: true })
  }, [pathname])

  return null
}
