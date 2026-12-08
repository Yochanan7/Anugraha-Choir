import { lazy, Suspense, useState } from 'react'
import { readLocalStorage, writeLocalStorage } from '../data/localStorage.js'
import { loadChart } from '../chords/chart.js'
import BackButton from './BackButton.jsx'
import ScriptureSection from './ScriptureSection.jsx'
import '../styles/song.css'

const ChordEditor = lazy(() => import('./ChordEditor.jsx'))

const fontSizeKey = 'anugraha-choir.lyrics-font-size'
const defaultSize = 22
const minSize = 16
const maxSize = 34
const step = 2

export default function SongReadingView(props) {
  return <SongReader key={props.song.id} {...props} />
}

function SongReader({ song, backTo, backLabel, actions }) {
  const [editingChords, setEditingChords] = useState(false)
  const [fontSize, setFontSize] = useState(() => {
    const stored = Number(readLocalStorage(fontSizeKey))
    return stored >= minSize && stored <= maxSize && stored % step === 0 ? stored : defaultSize
  })

  function updateFontSize(change) {
    const next = Math.min(maxSize, Math.max(minSize, fontSize + change))
    setFontSize(next)
    writeLocalStorage(fontSizeKey, String(next))
  }

  return (
    <main className="reading-layout">
      <div className="reader-tools">
        <BackButton to={backTo}>{backLabel}</BackButton>
        <div className="lyrics-controls" role="group" aria-label="Lyrics font size">
          <button className="control icon-control" type="button" aria-label="Decrease lyrics font size" disabled={fontSize === minSize} onClick={() => updateFontSize(-step)}>A−</button>
          <button className="control icon-control" type="button" aria-label="Increase lyrics font size" disabled={fontSize === maxSize} onClick={() => updateFontSize(step)}>A+</button>
        </div>
      </div>
      <h1 tabIndex={-1} className="song-title" lang="ne">{song.title}</h1>
      {actions}
      <button className="control chord-mode-toggle" type="button" onClick={() => setEditingChords(!editingChords)}>
        {editingChords ? 'Exit chord editing' : loadChart(song).entries.length ? 'Edit chords' : 'Add Chords'}
      </button>
      {editingChords ? (
        <Suspense fallback={<p role="status">Opening chord editor…</p>}>
          <ChordEditor song={song} fontSize={fontSize} />
        </Suspense>
      ) : (
        <article lang="ne">
          <div className="lyrics" style={{ fontSize: `${fontSize}px` }}>
            {song.lyrics.map((stanza, index) => <p key={index}>{stanza}</p>)}
          </div>
        </article>
      )}
      <ScriptureSection key={song.id} scriptures={song.scriptures} />
    </main>
  )
}
