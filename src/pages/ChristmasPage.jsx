import BackButton from '../components/BackButton.jsx'
import SongListItem from '../components/SongListItem.jsx'
import { getChristmasSongs } from '../data/christmasSongs.js'
import '../styles/category.css'

export default function ChristmasPage() {
  return (
    <main className="reading-layout">
      <BackButton to="/">Back to Home</BackButton>
      <h1 tabIndex={-1}>Christmas Song</h1>
      <ul className="song-list">
        {getChristmasSongs().map(({ id, title }) => (
          <SongListItem key={id} title={title} to={`/christmas/song/${id}`} />
        ))}
      </ul>
    </main>
  )
}
