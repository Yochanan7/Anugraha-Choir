import { lazy, Suspense, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import ScreenshotImport from '../components/ScreenshotImport.jsx'
import { categories } from '../data/categories.js'
import { saveLocalSong } from '../data/localSongs.js'
import '../styles/form.css'

const christmas = 'christmas'
const ChordEditor = lazy(() => import('../components/ChordEditor.jsx'))

function isSaturdayCategory(value) {
  return categories.some(({ slug }) => slug === value)
}

function collectionPath(category) {
  if (category === christmas) return '/christmas'
  return isSaturdayCategory(category) ? `/category/${category}` : '/saturday'
}

const fields = [
  ['title', 'Song title'],
  ['category', 'Category'],
  ['lyrics', 'Nepali lyrics'],
  ['reference', 'Bible scripture reference'],
  ['scripture', 'Related Nepali scripture text'],
]

export default function AddSongPage() {
  const [params] = useSearchParams()
  const requested = params.get('category')
  const preselected = requested === christmas || isSaturdayCategory(requested) ? requested : ''
  const [error, setError] = useState('')
  const [importOpen, setImportOpen] = useState(false)
  const [score, setScore] = useState(null)
  const [draftChart, setDraftChart] = useState(null)
  const [editingChords, setEditingChords] = useState(false)
  const [lyrics, setLyrics] = useState('')
  const navigate = useNavigate()

  function useTranscription({ lyrics: reviewedLyrics, ...reviewedScore }) {
    setLyrics(reviewedLyrics)
    setScore(reviewedScore)
    setDraftChart(null)
    setImportOpen(false)
    setError('')
  }

  function save(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const values = Object.fromEntries(fields.map(([name]) => [name, String(data.get(name) ?? '').trim()]))
    const scriptureRequired = !score || values.reference || values.scripture
    const missing = fields.find(([name]) =>
      !values[name] && (scriptureRequired || (name !== 'reference' && name !== 'scripture')),
    )

    if (missing) {
      const [name, label] = missing
      setError(`Enter a value for ${label.toLowerCase()}.`)
      form.elements.namedItem(name).focus()
      return
    }

    const { category, ...song } = values
    const isChristmas = category === christmas

    if (!isChristmas && !isSaturdayCategory(category)) {
      setError('Choose a song category.')
      form.elements.namedItem('category').focus()
      return
    }

    const saved = saveLocalSong({
      ...song,
      score,
      chordChart: draftChart,
      collection: isChristmas ? christmas : 'saturday',
      categorySlug: isChristmas ? null : category,
    })

    if (!saved) {
      setError('Could not save this song to local storage. Your entries are still here.')
      return
    }

    navigate(collectionPath(category), { replace: true })
  }

  return (
    <main className="reading-layout">
      <h1 tabIndex={-1}>Add Song</h1>
      <p className="secondary-text">Songs saved here stay on this device and are not shared with other members.</p>

      {editingChords ? (
        <>
          <button type="button" className="control list-action" onClick={() => setEditingChords(false)}>Done editing chords</button>
          <Suspense fallback={<p role="status">Opening chord editor…</p>}>
            <ChordEditor song={{ lyrics: [lyrics], score, chordChart: draftChart }} fontSize={22} onDraftChange={setDraftChart} />
          </Suspense>
        </>
      ) : importOpen ? (
        <ScreenshotImport onUse={useTranscription} onClose={() => setImportOpen(false)} />
      ) : (
        <div className="collection-actions list-action">
          <button type="button" className="control" onClick={() => setImportOpen(true)}>Import Screenshot</button>
          {score && <button type="button" className="control" onClick={() => setEditingChords(true)}>Edit imported chords</button>}
        </div>
      )}

      <form className="song-form" onSubmit={save} hidden={importOpen || editingChords}>
        <label>
          Song title
          <input name="title" required />
        </label>
        <div className="song-field">
          <label htmlFor="song-category">Category</label>
          <select id="song-category" key={preselected} name="category" defaultValue={preselected} required>
            <option value="">Choose a category</option>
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
        {score && <p className="secondary-text">Scripture is optional for this import. Enter both the reference and text if available.</p>}
        <label>
          Bible scripture reference
          <input name="reference" required={!score} />
        </label>
        <label>
          Related Nepali scripture text
          <textarea name="scripture" lang="ne" rows={4} required={!score} />
        </label>
        {error && <p role="alert">{error}</p>}
        <div className="collection-actions">
          <button className="control" type="submit">Save</button>
          <Link className="control" to={collectionPath(preselected)}>Cancel</Link>
        </div>
      </form>
    </main>
  )
}
