import { useMemo, useRef, useState } from 'react'
import ChordLine from './ChordLine.jsx'
import { graphemes, loadChart, lyricLines, saveChart } from '../chords/chart.js'
import { keys, parseChord, transposeChord } from '../chords/notation.js'
import '../styles/chords.css'

const maxHistory = 40

export default function ChordEditor({ song, fontSize, onDraftChange }) {
  const lines = useMemo(() => lyricLines(song.lyrics).map((text) => ({ text, segments: graphemes(text) })), [song.lyrics])
  const [chart, setChart] = useState(() => loadChart(song))
  const [history, setHistory] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [line, setLine] = useState(() => lines.findIndex(({ text }) => text.trim()))
  const [symbol, setSymbol] = useState('')
  const [storageError, setStorageError] = useState(false)
  const symbolField = useRef(null)

  const selected = chart.entries.find(({ id }) => id === selectedId)
  const activeLine = selected?.line ?? line
  const lastPosition = (lines[activeLine]?.segments.length ?? 0) - 1
  const key = chart.originalKey
  const displayedKey = key ? transposeChord(key, chart.semitones, key) : ''

  function persist(next) {
    setChart(next)
    if (onDraftChange) onDraftChange(next)
    else setStorageError(!saveChart(song.id, next))
  }

  function change(next) {
    setHistory([...history.slice(-(maxHistory - 1)), chart])
    persist(next)
  }

  function undo() {
    persist(history.at(-1))
    setHistory(history.slice(0, -1))
    setSelectedId(null)
    setSymbol('')
  }

  function select(id) {
    const entry = chart.entries.find((chord) => chord.id === id)
    if (!entry) return
    setSelectedId(id)
    setLine(entry.line)
    setSymbol(entry.symbol)
  }

  function updatePosition(id, position) {
    const entry = chart.entries.find((chord) => chord.id === id)
    if (entry.position === position) return
    change({ ...chart, entries: chart.entries.map((chord) => chord.id === id ? { ...chord, position } : chord) })
  }

  function addOrUpdate(event) {
    event.preventDefault()
    const value = symbol.trim()
    if (!value || activeLine < 0) return
    if (selected?.symbol === value) return

    if (selected) {
      change({ ...chart, entries: chart.entries.map((entry) => entry.id === selected.id ? { ...entry, symbol: value } : entry) })
    } else {
      const id = crypto.getRandomValues(new Uint32Array(4)).join('-')
      change({ ...chart, entries: [...chart.entries, { id, line: activeLine, position: 0, symbol: value }] })
      setSelectedId(id)
    }
    setSymbol(value)
  }

  function remove() {
    change({ ...chart, entries: chart.entries.filter(({ id }) => id !== selected.id) })
    setSelectedId(null)
    setSymbol('')
  }

  return (
    <section className="chord-editor" aria-label="Chord editor">
      <div className="chord-field">
        <label htmlFor="chord-original-key">Original key</label>
        <select id="chord-original-key" value={key} onChange={(event) => change({ ...chart, originalKey: event.target.value })}>
          <option value="">Choose a key</option>
          <optgroup label="Major">{keys.map((note) => <option key={note} value={note}>{note} major</option>)}</optgroup>
          <optgroup label="Minor">{keys.map((note) => <option key={note} value={note + 'm'}>{note} minor</option>)}</optgroup>
        </select>
      </div>
      <div className="collection-actions">
        <button className="control icon-control" type="button" aria-label="Transpose down one semitone" onClick={() => change({ ...chart, semitones: chart.semitones - 1 })}>−</button>
        <button className="control icon-control" type="button" aria-label="Transpose up one semitone" onClick={() => change({ ...chart, semitones: chart.semitones + 1 })}>+</button>
        <button className="control" type="button" disabled={!chart.semitones} onClick={() => change({ ...chart, semitones: 0 })}>Reset transposition</button>
        <button className="control" type="button" disabled={!history.length} onClick={undo}>Undo</button>
      </div>
      <p role="status">Key: {displayedKey || 'unspecified'} · {chart.semitones > 0 ? '+' : ''}{chart.semitones} semitones</p>
      {chart.entries.some(({ symbol }) => !parseChord(symbol)) && <p className="secondary-text">Unrecognised chords are kept as entered and skipped during transposition.</p>}
      {storageError && <p role="alert">Changes could not be saved on this device.</p>}

      <form className="chord-editor" onSubmit={addOrUpdate}>
        <div className="chord-field">
          <label htmlFor="chord-lyric-line">Lyric line</label>
          <select id="chord-lyric-line" value={activeLine} onChange={(event) => {
            setLine(Number(event.target.value))
            setSelectedId(null)
            setSymbol('')
          }}>
            {lines.map(({ text, segments }, index) => text.trim() && (
              <option key={index} value={index}>{index + 1}. {segments.slice(0, 28).map(({ text }) => text).join('')}</option>
            ))}
          </select>
        </div>
        {chart.entries.length > 0 && (
          <div className="chord-field">
            <label htmlFor="chord-selection">Select chord</label>
            <select id="chord-selection" value={selected?.id ?? ''} onChange={(event) => {
              if (event.target.value) select(event.target.value)
              else {
                setSelectedId(null)
                setSymbol('')
              }
            }}>
              <option value="">New chord</option>
              {chart.entries.map(({ id, line, position, symbol }) => (
                <option key={id} value={id}>{transposeChord(symbol, chart.semitones, key)} · line {line + 1}, position {position + 1}</option>
              ))}
            </select>
          </div>
        )}
        <label>
          Original chord symbol
          <input ref={symbolField} value={symbol} maxLength={40} required onChange={(event) => setSymbol(event.target.value)} />
        </label>
        <div className="collection-actions">
          <button className="control" type="submit" disabled={activeLine < 0}>{selected ? 'Update chord' : 'Add chord'}</button>
          {selected && (
            <>
              <button className="control icon-control" type="button" aria-label="Move chord left" disabled={selected.position <= 0} onClick={() => updatePosition(selected.id, selected.position - 1)}>←</button>
              <button className="control icon-control" type="button" aria-label="Move chord right" disabled={selected.position >= lastPosition} onClick={() => updatePosition(selected.id, selected.position + 1)}>→</button>
              <button className="control" type="button" onClick={remove}>Delete chord</button>
            </>
          )}
        </div>
      </form>
      <div className="chord-sheet" style={{ fontSize: `${fontSize}px` }}>
        {lines.map(({ text, segments }, index) => (
          <ChordLine
            key={index} line={text} segments={segments} chart={chart} fontSize={fontSize}
            chords={chart.entries.filter(({ line }) => line === index)} selectedId={selectedId}
            onSelect={select}
            onActivate={(id) => {
              select(id)
              symbolField.current?.focus()
            }}
            onMove={updatePosition}
          />
        ))}
      </div>
    </section>
  )
}
