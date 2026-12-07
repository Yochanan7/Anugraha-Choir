import { Link } from 'react-router-dom'
import BackButton from '../components/BackButton.jsx'
import SearchableSongList from '../components/SearchableSongList.jsx'
import { listChristmasSongs } from '../data/worshipCatalogue.js'

export default function ChristmasPage() {
  return (
    <main className="reading-layout">
      <BackButton to="/">Back to Home</BackButton>
      <h1 tabIndex={-1}>Christmas Song</h1>
      <Link className="control list-action" to="/songs/new?category=christmas">Add Song</Link>
      <SearchableSongList
        songs={listChristmasSongs()}
        songPath={(id) => `/christmas/song/${id}`}
        emptyMessage="No Christmas songs are available yet."
      />
    </main>
  )
}
