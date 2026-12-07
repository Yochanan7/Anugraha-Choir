import CategoryButton from '../components/CategoryButton.jsx'
import { categories } from '../data/categories.js'
import '../styles/home.css'

export default function HomePage() {
  return (
    <main className="home">
      <h1 tabIndex={-1}>Anugraha Choir</h1>
      <ul className="category-list">
        {categories.map(({ slug, label }) => (
          <li key={slug}>
            <CategoryButton to={`/category/${slug}`}>{label}</CategoryButton>
          </li>
        ))}
      </ul>
    </main>
  )
}
