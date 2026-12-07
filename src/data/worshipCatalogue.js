import { getChristmasSongs } from './christmasSongs.js'
import { getLocalSongs } from './localSongs.js'
import { getSongsByCategory } from './songs.js'

export function listChristmasSongs() {
  return getChristmasSongs(getLocalSongs('christmas'))
}

export function listSaturdaySongs(categorySlug, archive) {
  const songs = getSongsByCategory(categorySlug)

  if (archive) return songs.filter(({ id }) => archive.songIds.includes(id))

  return [...songs, ...getLocalSongs('saturday', categorySlug)]
}
