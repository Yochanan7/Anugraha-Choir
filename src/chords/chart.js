import { readLocalStorage, removeLocalStorage, writeLocalStorage } from '../data/localStorage.js'

let segmenter
const keyPrefix = 'anugraha-choir.chords.v1:'

export function graphemes(text) {
  if (typeof Intl.Segmenter === 'function') segmenter ??= new Intl.Segmenter('ne', { granularity: 'grapheme' })
  if (segmenter) return Array.from(segmenter.segment(text), ({ segment, index }) => ({ text: segment, index }))

  const parts = []
  let index = 0
  for (const character of text) {
    const previous = parts.at(-1)
    if (previous && (/^[\p{M}\u200c\u200d]$/u.test(character) || /[्\u200d]$/u.test(previous.text))) {
      previous.text += character
    } else {
      parts.push({ text: character, index })
    }
    index += character.length
  }
  return parts
}

export function lyricLines(lyrics) {
  return lyrics.flatMap((stanza) => stanza.split(/\r?\n/))
}

export function seedChart(song) {
  const lines = lyricLines(song.lyrics)
  const source = song.score?.sourceText?.split('\n') ?? []
  const candidates = song.score?.chordLines ?? []
  const mapped = new Map()
  let next = 0

  // Match original lyric rows in order. Old imports may have removed inline chord tokens.
  for (const [index, text] of source.entries()) {
    if (!text.trim()) continue
    const record = candidates.find(({ line }) => line === index + 1)
    let withoutChords = text
    for (const { column, symbol } of [...(record?.chords ?? [])].reverse()) {
      const chars = Array.from(withoutChords)
      const offset = column - 1
      const token = chars.slice(offset).join('').match(/^\[[^\]]+\]|^\([^)]+\)|^\S+/)?.[0] ?? symbol
      chars.splice(offset, Array.from(token).length)
      withoutChords = chars.join('')
    }
    if (record && !withoutChords.replace(/[\s|]/g, '')) continue
    const normalize = (value) => value.trim().replace(/\s+/g, ' ')
    const available = [normalize(text), normalize(withoutChords)].filter(Boolean)
    const match = lines.findIndex((line, lineIndex) => lineIndex >= next && available.includes(normalize(line)))
    if (match >= 0) {
      mapped.set(index + 1, match)
      next = match + 1
    }
  }

  const first = lines.findIndex((line) => line.trim())
  const entries = first === -1 ? [] : candidates.flatMap(({ line, chords }) => {
    const nextMatch = [...mapped].find(([sourceLine]) => sourceLine >= line)?.[1]
    const previousMatch = [...mapped].filter(([sourceLine]) => sourceLine < line).at(-1)?.[1]
    const target = nextMatch ?? previousMatch ?? first
    const positions = graphemes(lines[target])
    return chords.map(({ symbol, column }, index) => {
      const codeUnit = Array.from(lines[target]).slice(0, Math.max(0, column - 1)).join('').length
      const position = Math.max(0, positions.findLastIndex(({ index }) => index <= codeUnit))
      return { id: `ocr-${line}-${index}`, line: target, position, symbol }
    })
  })

  return { originalKey: '', semitones: 0, entries }
}

export function loadChart(song) {
  const base = song.chordChart ?? seedChart(song)
  if (!song.id) return fitChart(song.lyrics, base)
  try {
    const stored = JSON.parse(readLocalStorage(keyPrefix + song.id))
    if (Array.isArray(stored?.entries) && stored.revision === song.chartRevision) {
      return fitChart(song.lyrics, {
        originalKey: stored.originalKey, semitones: stored.semitones, entries: stored.entries,
      })
    }
  } catch {
    // The reviewed import is still available if the local chart cannot be read.
  }
  return fitChart(song.lyrics, base)
}

export function fitChart(lyrics, chart) {
  const lines = lyricLines(lyrics)
  const available = lines.map((text, index) => text.trim() ? index : -1).filter((index) => index >= 0)
  return {
    ...chart,
    entries: available.length ? chart.entries.map((entry) => {
      const line = available.includes(entry.line)
        ? entry.line
        : (available.find((index) => index > entry.line) ?? available.at(-1))
      const position = Math.max(0, Math.min(entry.position, graphemes(lines[line]).length - 1))
      return { ...entry, line, position }
    }) : [],
  }
}

export function saveChart(song, chart) {
  return writeLocalStorage(keyPrefix + song.id, JSON.stringify({ ...chart, revision: song.chartRevision }))
}

export function removeChart(songId) {
  removeLocalStorage(keyPrefix + songId)
}
