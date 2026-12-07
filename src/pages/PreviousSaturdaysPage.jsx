import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import BackButton from '../components/BackButton.jsx'
import { getPastSaturdays } from '../data/pastSaturdays.js'
import { formatWorshipDate } from '../utils/worshipDates.js'
import '../styles/category.css'

export default function PreviousSaturdaysPage() {
  return (
    <main className="reading-layout">
      <BackButton to="/saturday">Back to Saturday Song</BackButton>
      <h1 tabIndex={-1}>Previous Saturdays</h1>
      <p className="secondary-text">Demonstration collections for sample dates.</p>
      <ul className="song-list">
        {getPastSaturdays().map(({ id, date }) => (
          <li key={id}>
            <Link className="song-row" to={`/saturday/previous/${id}`}>
              <time lang="ne" dateTime={date}>{formatWorshipDate(date)?.label ?? date}</time>
              <ChevronRight size={20} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
