import { useParams } from 'react-router-dom'
import BackButton from '../components/BackButton.jsx'
import { categories } from '../data/categories.js'
import NotFoundPage from './NotFoundPage.jsx'

export default function CategoryPage() {
  const { categorySlug } = useParams()
  const category = categories.find(({ slug }) => slug === categorySlug)

  if (!category) return <NotFoundPage />

  return (
    <main className="reading-layout">
      <BackButton to="/">Back to Home</BackButton>
      <h1>{category.label}</h1>
      <p>No songs are available in this category yet.</p>
    </main>
  )
}
