import { Link } from 'react-router-dom'

export default function CategoryButton({ to, children }) {
  return (
    <Link className="category-button" to={to}>
      {children}
    </Link>
  )
}
