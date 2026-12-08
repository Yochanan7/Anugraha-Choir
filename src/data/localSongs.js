import { readLocalStorage, writeLocalStorage } from './localStorage.js'
import { fitChart, seedChart } from '../chords/chart.js'

const catalogueKey = 'anugraha-choir.local-songs.v1'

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

export function getLocalSongs(collection, categorySlug = null) {
  return (readSongs() ?? []).filter((song) =>
    song?.collection === collection && song.categorySlug === categorySlug,
  )
}

export function saveLocalSong({ collection, categorySlug, title, lyrics, reference, scripture, score, chordChart }) {
  const songs = readSongs()
  if (!songs) return false

  const id = `local-${crypto.getRandomValues(new Uint32Array(4)).join('-')}`
  const song = {
    id,
    collection,
    categorySlug,
    title,
    lyrics: [lyrics],
    scriptures: reference && scripture
      ? [{ id: `${id}-scripture`, reference, text: scripture, label: 'स्थानीय रूपमा थपिएको पाठ' }]
      : [],
    ...(score && { score }),
    ...(score && { chordChart: chordChart ? fitChart([lyrics], chordChart) : seedChart({ lyrics: [lyrics], score }) }),
  }
  return writeLocalStorage(catalogueKey, JSON.stringify([...songs, song]))
}
