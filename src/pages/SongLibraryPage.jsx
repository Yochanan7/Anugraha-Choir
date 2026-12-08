import { Link } from 'react-router-dom'
import BackButton from '../components/BackButton.jsx'
import SearchableSongList from '../components/SearchableSongList.jsx'
import { listLibrarySongs } from '../data/songLibrary.js'

export default function SongLibraryPage({ mine = false }) {
  return (
    <main className="reading-layout">
      <BackButton to="/">Back to Home</BackButton>
      <h1 tabIndex={-1}>{mine ? 'My Songs' : 'All Songs'}</h1>
      {mine && <Link className="control list-action" to="/songs/new?from=my-songs">Add Song</Link>}
      <SearchableSongList
        key={String(mine)}
        songs={listLibrarySongs({ mine })}
        songPath={(id) => `/songs/${id}${mine ? '?from=my-songs' : ''}`}
        emptyMessage={mine ? 'No songs saved on this device yet.' : 'No songs available.'}
      />
    </main>
  )
}
