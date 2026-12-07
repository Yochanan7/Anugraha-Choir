import { useParams } from 'react-router-dom'
import BackButton from '../components/BackButton.jsx'
import SongListItem from '../components/SongListItem.jsx'
import { categories } from '../data/categories.js'
import { getSongsByCategory } from '../data/songs.js'
import '../styles/category.css'
import NotFoundPage from './NotFoundPage.jsx'

export default function CategoryPage() {
  const { categorySlug } = useParams()
  const category = categories.find(({ slug }) => slug === categorySlug)

  if (!category) return <NotFoundPage />

  const songs = getSongsByCategory(category.slug)

  return (
    <main className="reading-layout">
      <BackButton to="/saturday">Back to Saturday Song</BackButton>
      <h1 tabIndex={-1}>{category.label}</h1>
      {songs.length ? (
        <ul className="song-list">
          {songs.map((song) => <SongListItem key={song.id} title={song.title} to={`/category/${category.slug}/song/${song.id}`} />)}
        </ul>
      ) : (
        <p className="secondary-text">No songs are available in this category yet.</p>
      )}
    </main>
  )
}
