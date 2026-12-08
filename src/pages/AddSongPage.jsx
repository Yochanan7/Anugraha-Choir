import { lazy, Suspense, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import ScreenshotImport from '../components/ScreenshotImport.jsx'
import { categories } from '../data/categories.js'
import { getOwnedSong, remapChart, saveLocalSong } from '../data/localSongs.js'
import { loadChart } from '../chords/chart.js'
import NotFoundPage from './NotFoundPage.jsx'
import '../styles/form.css'

const christmas = 'christmas'
const library = 'library'
const ChordEditor = lazy(() => import('../components/ChordEditor.jsx'))

function isSaturdayCategory(value) {
  return categories.some(({ slug }) => slug === value)
}

function collectionPath(category) {
  if (category === christmas) return '/christmas'
  if (category === library) return '/songs/mine'
  return isSaturdayCategory(category) ? `/category/${category}` : '/saturday'
}

export default function AddSongPage() {
  const { songId } = useParams()
  const song = songId ? getOwnedSong(songId) : null
  if (songId && !song) return <NotFoundPage backTo="/songs/mine" backLabel="Back to My Songs" />
  return <SongForm key={songId ?? 'new'} song={song} />
}

function SongForm({ song }) {
  const [params] = useSearchParams()
  const fromLibrary = params.get('from') === 'my-songs'
  const requested = params.get('category')
  const preselected = song
    ? (song.collection === 'saturday' ? song.categorySlug : song.collection)
    : requested === christmas || isSaturdayCategory(requested) ? requested : fromLibrary ? library : ''
  const originalLyrics = song?.lyrics.join('\n\n') ?? ''
  const [error, setError] = useState('')
  const [importOpen, setImportOpen] = useState(false)
  const [score, setScore] = useState(song?.score)
  const [draft, setDraft] = useState(null)
  const [editingChords, setEditingChords] = useState(false)
  const [lyrics, setLyrics] = useState(originalLyrics)
  const navigate = useNavigate()
  const title = song ? 'Edit Song' : 'Add Song'
  const cancelPath = song ? `/songs/${song.id}?from=my-songs`
    : fromLibrary ? '/songs/mine' : collectionPath(preselected)

  function songLyrics(value) {
    return song && value === originalLyrics ? song.lyrics : [value.trim()]
  }

  function chartFor(nextLyrics) {
    if (draft) return remapChart(draft.lyrics, nextLyrics, draft.chart)
    if (song && score === song.score) return remapChart(song.lyrics, nextLyrics, loadChart(song))
    return loadChart({ lyrics: nextLyrics, score })
  }

  function useTranscription({ lyrics: reviewedLyrics, ...reviewedScore }) {
    setLyrics(reviewedLyrics)
    setScore(reviewedScore)
    setDraft(null)
    setImportOpen(false)
    setError('')
  }

  function save(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const values = Object.fromEntries(
      ['title', 'category', 'reference', 'scripture'].map((name) => [name, String(data.get(name) ?? '').trim()]),
    )

    const missing = !values.title ? ['title', 'Enter a value for song title.']
      : !lyrics.trim() ? ['lyrics', 'Enter at least one lyric line.']
        : !values.category ? ['category', 'Choose a song collection.']
          : values.scripture && !values.reference ? ['reference', 'Enter the scripture reference.']
            : values.reference && !values.scripture ? ['scripture', 'Enter the related scripture text.'] : null
    if (missing) {
      setError(missing[1])
      form.elements.namedItem(missing[0]).focus()
      return
    }

    const { category, ...fields } = values
    const saturday = isSaturdayCategory(category)
    if (!saturday && category !== christmas && category !== library) {
      setError('Choose a song collection.')
      form.elements.namedItem('category').focus()
      return
    }

    const nextLyrics = songLyrics(lyrics)
    const chordChart = draft || (song && (lyrics !== originalLyrics || score !== song.score))
      ? chartFor(nextLyrics) : undefined
    const saved = saveLocalSong({
      ...fields,
      id: song?.id,
      lyrics: nextLyrics,
      score,
      chordChart,
      collection: saturday ? 'saturday' : category,
      categorySlug: saturday ? category : null,
    })
    if (!saved) {
      setError('Could not save this song to local storage. Your entries are still here.')
      return
    }

    navigate(song ? cancelPath : fromLibrary ? '/songs/mine' : collectionPath(category), { replace: true })
  }

  const editedLyrics = editingChords ? songLyrics(lyrics) : null

  return (
    <main className="reading-layout">
      <h1 tabIndex={-1}>{title}</h1>
      <p className="secondary-text">Songs saved here stay on this device and are not shared with other members.</p>

      {editingChords ? (
        <>
          <button type="button" className="control list-action" onClick={() => setEditingChords(false)}>Done editing chords</button>
          <Suspense fallback={<p role="status">Opening chord editor…</p>}>
            <ChordEditor
              song={{ lyrics: editedLyrics, chordChart: chartFor(editedLyrics) }}
              fontSize={22}
              onDraftChange={(chart) => setDraft({ chart, lyrics: editedLyrics })}
            />
          </Suspense>
        </>
      ) : importOpen ? (
        <ScreenshotImport onUse={useTranscription} onClose={() => setImportOpen(false)} />
      ) : (
        <div className="collection-actions list-action">
          <button type="button" className="control" onClick={() => setImportOpen(true)}>Import Screenshot</button>
          <button
            type="button" className="control" disabled={!lyrics.trim()} onClick={() => setEditingChords(true)}
          >
            {score ? 'Edit imported chords' : (draft?.chart.entries.length || (song && loadChart(song).entries.length)) ? 'Edit chords' : 'Add Chords'}
          </button>
        </div>
      )}

      <form className="song-form" onSubmit={save} hidden={importOpen || editingChords}>
        <label>
          Song title
          <input name="title" defaultValue={song?.title} required />
        </label>
        <div className="song-field">
          <label htmlFor="song-category">Category</label>
          <select id="song-category" name="category" defaultValue={preselected} required>
            <option value="">Choose a category</option>
            <option value={library}>Library only</option>
            <optgroup label="Saturday Song">
              {categories.map(({ slug, label }) => <option key={slug} value={slug}>{label}</option>)}
            </optgroup>
            <option value={christmas}>Christmas Song</option>
          </select>
        </div>
        <label>
          Nepali lyrics
          <textarea name="lyrics" lang="ne" rows={6} value={lyrics} onChange={(event) => setLyrics(event.target.value)} required />
        </label>
        <p className="secondary-text">Scripture is optional. Enter both the reference and text if available.</p>
        <label>
          Bible scripture reference
          <input name="reference" defaultValue={song?.scriptures?.[0]?.reference} />
        </label>
        <label>
          Related Nepali scripture text
          <textarea name="scripture" lang="ne" rows={4} defaultValue={song?.scriptures?.[0]?.text} />
        </label>
        {error && <p role="alert">{error}</p>}
        <div className="collection-actions">
          <button className="control" type="submit">Save</button>
          <Link className="control" to={cancelPath}>Cancel</Link>
        </div>
      </form>
    </main>
  )
}
