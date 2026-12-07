import BackButton from '../components/BackButton.jsx'
import CategoryButton from '../components/CategoryButton.jsx'
import { categories } from '../data/categories.js'
import '../styles/home.css'

export default function SaturdayPage() {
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
      <div className="saturday-back">
        <BackButton to="/">Back to Home</BackButton>
      </div>
    </main>
  )
}
