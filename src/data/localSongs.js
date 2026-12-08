import { readLocalStorage, writeLocalStorage } from './localStorage.js'
import { fitChart, lyricLines, removeChart, seedChart } from '../chords/chart.js'

const catalogueKey = 'anugraha-choir.local-songs.v1'
const scriptureLabel = 'स्थानीय रूपमा थपिएको पाठ'

function readSongs() {
  const stored = readLocalStorage(catalogueKey)
  if (stored === null) return []

  try {
    const songs = JSON.parse(stored)
    return Array.isArray(songs) ? songs : null
  } catch {
    return null
  }
}

export function listLocalSongs() {
  return (readSongs() ?? []).filter((song) => song?.id && typeof song.title === 'string')
}

export function isDeviceSong(song) {
  // Records written before ownership metadata were all created on this device.
  return song?.owner === 'device' || (song?.owner == null && song?.id?.startsWith('local-'))
}

export function getOwnedSong(id) {
  return listLocalSongs().find((song) => song.id === id && isDeviceSong(song))
}

export function getLocalSongs(collection, categorySlug = null) {
  return listLocalSongs().filter((song) => song.collection === collection && song.categorySlug === categorySlug)
}

function editedScriptures(previous, id, reference, scripture) {
  const [first, ...rest] = previous?.scriptures ?? []
  if (!reference || !scripture) return rest
  return [
    { ...first, id: first?.id ?? `${id}-scripture`, reference, text: scripture, label: first?.label ?? scriptureLabel },
    ...rest,
  ]
}

export function saveLocalSong({ id, collection, categorySlug, title, lyrics, reference, scripture, score, chordChart }) {
  const songs = readSongs()
  if (!songs || !title.trim() || !lyrics.some((line) => line.trim())) return false

  const index = id ? songs.findIndex((song) => song?.id === id && isDeviceSong(song)) : -1
  if (id && index === -1) return false
  const previous = songs[index]
  const songId = id ?? `local-${crypto.getRandomValues(new Uint32Array(4)).join('-')}`
  const song = {
    ...previous,
    id: songId,
    owner: 'device',
    source: score ? 'import' : (previous?.source ?? 'manual'),
    collection,
    categorySlug,
    title,
    lyrics,
    scriptures: editedScriptures(previous, songId, reference, scripture),
    ...(score && { score }),
  }
  if (chordChart) {
    song.chordChart = fitChart(lyrics, chordChart)
    song.chartRevision = (previous?.chartRevision ?? 0) + 1
  } else if (!previous && score) {
    song.chordChart = seedChart(song)
  }

  if (index === -1) songs.push(song)
  else songs[index] = song
  return writeLocalStorage(catalogueKey, JSON.stringify(songs))
}

export function deleteLocalSong(id) {
  const songs = readSongs()
  if (!songs?.some((song) => song?.id === id && isDeviceSong(song))) return false
  if (!writeLocalStorage(catalogueKey, JSON.stringify(songs.filter((song) => song?.id !== id)))) return false
  removeChart(id)
  return true
}

export function remapChart(previousLyrics, lyrics, chart) {
  const previous = lyricLines(previousLyrics)
  const next = lyricLines(lyrics)
  const matching = new Map()
  const used = new Set()
  previous.forEach((line, index) => {
    if (next[index] === line) {
      matching.set(index, index)
      used.add(index)
    }
  })
  previous.forEach((line, index) => {
    if (matching.has(index) || !line.trim()) return
    const target = next.findIndex((text, position) => text === line && !used.has(position))
    if (target === -1) return
    matching.set(index, target)
    used.add(target)
  })
  return fitChart(lyrics, {
    ...chart,
    entries: chart.entries.map((entry) => ({ ...entry, line: matching.get(entry.line) ?? entry.line })),
  })
}
