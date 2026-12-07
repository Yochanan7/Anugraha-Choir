import { useParams } from 'react-router-dom'
import SongReadingView from '../components/SongReadingView.jsx'
import { categories } from '../data/categories.js'
import { getPastSaturday } from '../data/pastSaturdays.js'
import { listSaturdaySongs } from '../data/worshipCatalogue.js'
import NotFoundPage from './NotFoundPage.jsx'

export default function SongPage() {
  const { archiveId, categorySlug, songId } = useParams()
  const archive = getPastSaturday(archiveId)
  const category = categories.find(({ slug }) => slug === categorySlug)

  if (archiveId && !archive) {
    return <NotFoundPage backTo="/saturday/previous" backLabel="Back to Previous Saturdays" />
  }

  const archivePath = archive ? `/saturday/previous/${archive.id}` : ''

  if (!category) {
    return archive
      ? <NotFoundPage backTo={archivePath} backLabel="Back to archived collection" />
      : <NotFoundPage />
  }

  const categoryPath = `${archivePath}/category/${category.slug}`
  const backLabel = `Back to ${category.label}`
  const song = listSaturdaySongs(category.slug, archive).find(({ id }) => id === songId)

  if (!song) {
    return (
      <NotFoundPage backTo={categoryPath} backLabel={backLabel} message="This song could not be found in this category." />
    )
  }

  return <SongReadingView song={song} backTo={categoryPath} backLabel={backLabel} />
}
