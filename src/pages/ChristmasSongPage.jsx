import { useParams } from 'react-router-dom'
import SongReadingView from '../components/SongReadingView.jsx'
import { listChristmasSongs } from '../data/worshipCatalogue.js'
import NotFoundPage from './NotFoundPage.jsx'

export default function ChristmasSongPage() {
  const { songId } = useParams()
  const song = listChristmasSongs().find(({ id }) => id === songId)
  const backTo = '/christmas'
  const backLabel = 'Back to Christmas Song'

  return song ? (
    <SongReadingView song={song} backTo={backTo} backLabel={backLabel} />
  ) : (
    <NotFoundPage backTo={backTo} backLabel={backLabel} message="This Christmas song could not be found." />
  )
}
