import { categories } from './categories.js'
import { getChristmasSongs } from './christmasSongs.js'
import { isDeviceSong, listLocalSongs } from './localSongs.js'
import { getSongsByCategory } from './songs.js'

const byTitle = new Intl.Collator('ne-NP', { sensitivity: 'base' })

export function listLibrarySongs({ mine = false } = {}) {
  const local = listLocalSongs()
  const songs = mine
    ? local.filter(isDeviceSong)
    : [...categories.flatMap(({ slug }) => getSongsByCategory(slug)), ...getChristmasSongs(), ...local]

  // Collection and archive appearances share the source song's ID.
  return [...new Map(songs.map((song) => [song.id, song])).values()]
    .sort((first, second) => byTitle.compare(first.title, second.title))
}

export function getLibrarySong(id) {
  return listLibrarySongs().find((song) => song.id === id)
}
