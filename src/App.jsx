import { Route, Routes } from 'react-router-dom'
import RouteFocus from './components/RouteFocus.jsx'
import CategoryPage from './pages/CategoryPage.jsx'
import HomePage from './pages/HomePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import SongPage from './pages/SongPage.jsx'

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/category/:categorySlug" element={<CategoryPage />} />
        <Route path="/category/:categorySlug/song/:songId" element={<SongPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <RouteFocus />
    </>
  )
}
