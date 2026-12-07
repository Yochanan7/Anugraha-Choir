import { Link, useParams } from 'react-router-dom'
import BackButton from '../components/BackButton.jsx'
import CategoryButton from '../components/CategoryButton.jsx'
import { categories } from '../data/categories.js'
import { getPastSaturday } from '../data/pastSaturdays.js'
import { formatWorshipDate } from '../utils/worshipDates.js'
import NotFoundPage from './NotFoundPage.jsx'
import '../styles/home.css'

export default function SaturdayPage() {
  const { archiveId } = useParams()
  const archive = getPastSaturday(archiveId)

  if (archiveId && !archive) {
    return <NotFoundPage backTo="/saturday/previous" backLabel="Back to Previous Saturdays" />
  }

  const categoryBase = archive ? `/saturday/previous/${archive.id}/category` : '/category'

  return (
    <main className="home">
      {archive ? (
        <>
          <h1 tabIndex={-1}><time lang="ne" dateTime={archive.date}>{formatWorshipDate(archive.date)?.label ?? archive.date}</time></h1>
          <p className="secondary-text">Demonstration collection</p>
        </>
      ) : (
        <h1 tabIndex={-1}>Anugraha Choir</h1>
      )}
      <ul className="category-list">
        {categories.map(({ slug, label }) => (
          <li key={slug}>
            <CategoryButton to={`${categoryBase}/${slug}`}>{label}</CategoryButton>
          </li>
        ))}
      </ul>
      <div className="saturday-back">
        {archive ? (
          <BackButton to="/saturday/previous">Back to Previous Saturdays</BackButton>
        ) : (
          <>
            <div className="collection-actions">
              <Link className="control" to="/saturday/previous">Previous Saturdays</Link>
              <Link className="control" to="/songs/new">Add Song</Link>
            </div>
            <BackButton to="/">Back to Home</BackButton>
          </>
        )}
      </div>
    </main>
  )
}
