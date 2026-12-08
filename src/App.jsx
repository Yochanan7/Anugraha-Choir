import { Route, Routes } from 'react-router-dom'
import RouteFocus from './components/RouteFocus.jsx'
import AppHeader from './components/AppHeader.jsx'
import AddSongPage from './pages/AddSongPage.jsx'
import CategoryPage from './pages/CategoryPage.jsx'
import ChristmasPage from './pages/ChristmasPage.jsx'
import ChristmasSongPage from './pages/ChristmasSongPage.jsx'
import HomePage from './pages/HomePage.jsx'
import LibrarySongPage from './pages/LibrarySongPage.jsx'
import SongLibraryPage from './pages/SongLibraryPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import PreviousSaturdaysPage from './pages/PreviousSaturdaysPage.jsx'
import SaturdayPage from './pages/SaturdayPage.jsx'
import SongPage from './pages/SongPage.jsx'

export default function App() {
  return (
    <>
      <AppHeader />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/saturday" element={<SaturdayPage />} />
        <Route path="/saturday/previous" element={<PreviousSaturdaysPage />} />
        <Route path="/saturday/previous/:archiveId" element={<SaturdayPage />} />
        <Route path="/saturday/previous/:archiveId/category/:categorySlug" element={<CategoryPage />} />
        <Route path="/saturday/previous/:archiveId/category/:categorySlug/song/:songId" element={<SongPage />} />
        <Route path="/songs" element={<SongLibraryPage />} />
        <Route path="/songs/mine" element={<SongLibraryPage mine />} />
        <Route path="/songs/new" element={<AddSongPage />} />
        <Route path="/songs/:songId/edit" element={<AddSongPage />} />
        <Route path="/songs/:songId" element={<LibrarySongPage />} />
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
