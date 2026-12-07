import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function SongListItem({ title, to }) {
  return (
    <li>
      <Link className="song-row" to={to}>
        <span lang="ne">{title}</span>
        <ChevronRight size={20} aria-hidden="true" />
      </Link>
    </li>
  )
}
