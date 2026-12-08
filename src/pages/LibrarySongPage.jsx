import { useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import SongReadingView from '../components/SongReadingView.jsx'
import { deleteLocalSong, isDeviceSong } from '../data/localSongs.js'
import { getLibrarySong } from '../data/songLibrary.js'
import NotFoundPage from './NotFoundPage.jsx'

function SongActions({ song }) {
  const dialog = useRef(null)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  function remove() {
    if (!deleteLocalSong(song.id)) {
      setError('Could not delete this song from local storage.')
      return
    }
    dialog.current.close()
    navigate('/songs/mine', { replace: true })
  }

  return (
    <div className="collection-actions song-library-actions">
      <Link className="control" to={`/songs/${song.id}/edit`}>Edit song</Link>
      <button className="control" type="button" onClick={() => {
        setError('')
        dialog.current.showModal()
      }}>Delete song</button>
      <dialog ref={dialog} className="song-delete-dialog" aria-labelledby="delete-song-title">
        <h2 id="delete-song-title">Delete this song?</h2>
        <p><span lang="ne">{song.title}</span> will be removed from this device and its worship collection.</p>
        {error && <p role="alert">{error}</p>}
        <form method="dialog" className="collection-actions">
          <button className="control" autoFocus>Cancel</button>
          <button className="control" type="button" onClick={remove}>Delete song</button>
        </form>
      </dialog>
    </div>
  )
}

export default function LibrarySongPage() {
  const { songId } = useParams()
  const [params] = useSearchParams()
  const mine = params.get('from') === 'my-songs'
  const backTo = mine ? '/songs/mine' : '/songs'
  const backLabel = mine ? 'Back to My Songs' : 'Back to All Songs'
  const song = getLibrarySong(songId)

  if (!song) return <NotFoundPage backTo={backTo} backLabel={backLabel} />
  return (
    <SongReadingView
      song={song}
      backTo={backTo}
      backLabel={backLabel}
      actions={isDeviceSong(song) && <SongActions key={song.id} song={song} />}
    />
  )
}
