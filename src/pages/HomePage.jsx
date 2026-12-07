import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getChristmasCountdown, getWorshipDate, MINUTE_MS } from '../utils/worshipDates.js'
import '../styles/home.css'

function formatCountdown(countdown) {
  if (countdown.isChristmas) return 'Merry Christmas!'

  return ['day', 'hour', 'minute'].map((unit) => {
    const value = countdown[unit + 's']
    return `${value} ${unit}${value === 1 ? '' : 's'}`
  }).join(' · ')
}

export default function HomePage({ scheduledWorshipDate }) {
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    let timer

    function refresh() {
      window.clearTimeout(timer)
      if (document.hidden) return

      const current = Date.now()
      setNow(current)
      timer = window.setTimeout(refresh, MINUTE_MS - current % MINUTE_MS)
    }

    refresh()
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    window.addEventListener('pageshow', refresh)

    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('pageshow', refresh)
    }
  }, [])

  const countdown = getChristmasCountdown(now)
  const worshipDate = getWorshipDate(now, scheduledWorshipDate)

  return (
    <main className="home">
      <h1 tabIndex={-1}>Anugraha Choir</h1>
      <ul className="category-list">
        <li>
          <Link className="category-button worship-card" to="/christmas" aria-labelledby="christmas-title" aria-describedby="christmas-countdown">
            <span id="christmas-title">Christmas Song</span>
            <span id="christmas-countdown" className="worship-detail">
              {formatCountdown(countdown)}
            </span>
          </Link>
        </li>
        <li>
          <Link className="category-button worship-card" to="/saturday" aria-labelledby="saturday-title" aria-describedby="saturday-date">
            <span id="saturday-title">Saturday Song</span>
            {worshipDate ? (
              <time id="saturday-date" className="worship-detail" lang="ne" dateTime={worshipDate.date}>
                {worshipDate.label}
              </time>
            ) : (
              <span id="saturday-date" className="worship-detail">Nepali date unavailable</span>
            )}
          </Link>
        </li>
      </ul>
    </main>
  )
}
