import { Link, useParams } from 'react-router-dom'
import BackButton from '../components/BackButton.jsx'
import SearchableSongList from '../components/SearchableSongList.jsx'
import { categories } from '../data/categories.js'
import { getPastSaturday } from '../data/pastSaturdays.js'
import { listSaturdaySongs } from '../data/worshipCatalogue.js'
import NotFoundPage from './NotFoundPage.jsx'

export default function CategoryPage() {
  const { archiveId, categorySlug } = useParams()
  const archive = getPastSaturday(archiveId)
  const category = categories.find(({ slug }) => slug === categorySlug)

  if (archiveId && !archive) {
    return <NotFoundPage backTo="/saturday/previous" backLabel="Back to Previous Saturdays" />
  }

  const backTo = archive ? `/saturday/previous/${archive.id}` : '/saturday'
  const backLabel = archive ? 'Back to archived collection' : 'Back to Saturday Song'

  if (!category) {
    return archive ? <NotFoundPage backTo={backTo} backLabel={backLabel} /> : <NotFoundPage />
  }

  const categoryPath = `${archive ? backTo : ''}/category/${category.slug}`

  return (
    <main className="reading-layout">
      <BackButton to={backTo}>{backLabel}</BackButton>
      <h1 tabIndex={-1}>{category.label}</h1>
      {!archive && <Link className="control list-action" to={`/songs/new?category=${category.slug}`}>Add Song</Link>}
      <SearchableSongList
        key={categoryPath}
        songs={listSaturdaySongs(category.slug, archive)}
        songPath={(id) => `${categoryPath}/song/${id}`}
        emptyMessage="No songs are available in this category yet."
      />
    </main>
  )
}
