// Recognise chord qualities and extensions separately from the root and bass.
const notePattern = '[A-G](?:[#♯]{1,2}|[b♭]{1,2})?'
const chord = new RegExp(`^(${notePattern})(.*?)(?:/(${notePattern}))?$`)
const alteration = '[#♯b♭+-]?(?:2|3|4|5|6|7|9|11|13)'
const quality = '(?:maj|min|dim|aug|sus|add|omit|no|alt|m|M|Δ|°|ø|[+-])'
const suffix = new RegExp(`^(?:${quality}|${alteration}|/(?:9|11|13)|\\(${alteration}(?:,\\s*${alteration})*\\))*$`)
const natural = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const sharps = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const flats = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
const flatKeys = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm', 'Abm'])

export const keys = ['C', 'Db', 'C#', 'D', 'Eb', 'D#', 'E', 'F', 'Gb', 'F#', 'G', 'Ab', 'G#', 'A', 'Bb', 'A#', 'B']

export function parseChord(symbol) {
  const match = chord.exec(symbol)
  return match && suffix.test(match[2]) ? { root: match[1], quality: match[2], bass: match[3] } : null
}

function shiftNote(note, semitones, preferFlats) {
  const [letter, ...accidentals] = note
  const value = accidentals.reduce((pitch, accidental) => pitch + ('b♭'.includes(accidental) ? -1 : 1), natural[letter])
  const pitch = ((value + semitones) % 12 + 12) % 12
  const spelling = preferFlats ?? /[b♭]/.test(note)
  const shifted = (spelling ? flats : sharps)[pitch]
  return /[♯♭]/.test(note) ? shifted.replace('#', '♯').replace('b', '♭') : shifted
}

export function transposeChord(symbol, semitones, originalKey = '') {
  if (!semitones) return symbol
  const parsed = parseChord(symbol)
  if (!parsed) return symbol

  const preferFlats = originalKey
    ? flatKeys.has(originalKey.replace('♭', 'b').replace('♯', '#'))
    : undefined
  const { root, quality: ending, bass } = parsed
  return shiftNote(root, semitones, preferFlats) + ending +
    (bass ? '/' + shiftNote(bass, semitones, preferFlats) : '')
}
