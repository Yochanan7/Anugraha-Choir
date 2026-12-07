import { Route, Routes } from 'react-router-dom'
import RouteFocus from './components/RouteFocus.jsx'
import CategoryPage from './pages/CategoryPage.jsx'
import ChristmasPage from './pages/ChristmasPage.jsx'
import ChristmasSongPage from './pages/ChristmasSongPage.jsx'
import HomePage from './pages/HomePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import SaturdayPage from './pages/SaturdayPage.jsx'
import SongPage from './pages/SongPage.jsx'

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/saturday" element={<SaturdayPage />} />
        <Route path="/christmas" element={<ChristmasPage />} />
        <Route path="/christmas/song/:songId" element={<ChristmasSongPage />} />
        <Route path="/category/:categorySlug" element={<CategoryPage />} />
        <Route path="/category/:categorySlug/song/:songId" element={<SongPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <RouteFocus />
    </>
  )
}
