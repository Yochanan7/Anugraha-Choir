import { useParams } from 'react-router-dom'
import BackButton from '../components/BackButton.jsx'
import ScriptureSection from '../components/ScriptureSection.jsx'
import { categories } from '../data/categories.js'
import { getSongById } from '../data/songs.js'
import NotFoundPage from './NotFoundPage.jsx'
import '../styles/song.css'

export default function SongPage() {
  const { categorySlug, songId } = useParams()
  const category = categories.find(({ slug }) => slug === categorySlug)

  if (!category) return <NotFoundPage />

  const categoryPath = `/category/${category.slug}`
  const backLabel = `Back to ${category.label}`
  const song = getSongById(category.slug, songId)

  if (!song) {
    return (
      <NotFoundPage backTo={categoryPath} backLabel={backLabel} message="This song could not be found in this category." />
    )
  }

  return (
    <main className="reading-layout">
      <BackButton to={categoryPath}>{backLabel}</BackButton>
      <article lang="ne">
        <h1 tabIndex={-1} className="song-title">{song.title}</h1>
        <div className="lyrics">
          {song.lyrics.map((stanza, index) => <p key={index}>{stanza}</p>)}
        </div>
      </article>
      <ScriptureSection key={song.id} scriptures={song.scriptures} />
    </main>
  )
}
