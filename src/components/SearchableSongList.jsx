import { useState } from 'react'
import SongListItem from './SongListItem.jsx'
import '../styles/category.css'

function normalizeTitle(title) {
  return title.normalize('NFC').toLowerCase().trim()
}

export default function SearchableSongList({ songs, songPath, emptyMessage }) {
  const [query, setQuery] = useState('')
  const search = normalizeTitle(query)
  const results = songs.filter(({ title, englishTitle }) =>
    normalizeTitle(title).includes(search) || (englishTitle && normalizeTitle(englishTitle).includes(search)),
  )

  return (
    <>
      <label className="song-search">
        <span>Search songs</span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <p className="visually-hidden" role="status">
        {search && results.length > 0 ? `${results.length} songs found` : ''}
      </p>
      {results.length > 0 ? (
        <ul className="song-list">
          {results.map(({ id, title }) => (
            <SongListItem key={id} title={title} to={songPath(id)} />
          ))}
        </ul>
      ) : (
        <p className="secondary-text" role="status">
          {search ? 'No songs match your search.' : emptyMessage}
        </p>
      )}
    </>
  )
}
