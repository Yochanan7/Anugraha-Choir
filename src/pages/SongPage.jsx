import { useParams } from 'react-router-dom'
import SongReadingView from '../components/SongReadingView.jsx'
import { categories } from '../data/categories.js'
import { getSongById } from '../data/songs.js'
import NotFoundPage from './NotFoundPage.jsx'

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

  return <SongReadingView song={song} backTo={categoryPath} backLabel={backLabel} />
}
