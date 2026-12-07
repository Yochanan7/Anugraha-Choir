import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function SongListItem({ song }) {
  return (
    <li>
      <Link className="song-row" to={`/category/${song.categorySlug}/song/${song.id}`}>
        <span lang="ne">{song.title}</span>
        <ChevronRight size={20} aria-hidden="true" />
      </Link>
    </li>
  )
}
