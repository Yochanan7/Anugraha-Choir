import { parseChord } from '../chords/notation.js'

export function splitTranscription(text, keepAllLines = false) {
  const sourceText = text.replace(/\r\n?/g, '\n')
  const lyrics = []
  const chordLines = []

  for (const [index, line] of sourceText.split('\n').entries()) {
    const tokens = [...line.matchAll(/\[[^\]\s]+\]|\([^()\s]+\)|[^\s|[\]()]+/g)]
    const candidates = tokens.filter(([token]) => parseChord(token.replace(/^[[(]|[\])]$/g, '')))
    const chordOnly = candidates.length > 1 && candidates.length === tokens.length
    const nepaliLine = /\p{Script=Devanagari}/u.test(line)
    const matches = candidates.filter(([token]) => chordOnly || nepaliLine || tokens.length === 1 || /^[[(]/.test(token))

    if (matches.length > 0) {
      chordLines.push({
        line: index + 1,
        text: line,
        chords: matches.map(({ 0: token, index: offset }) => ({
          symbol: token.replace(/^[[(]|[\])]$/g, ''),
          column: Array.from(line.slice(0, offset)).length + 1,
        })),
      })
    }

    // An inline chord guess must never remove part of a lyric line.
    if (!chordOnly || keepAllLines) lyrics.push(line)
  }
  return { lyrics: lyrics.join('\n').trim(), sourceText, chordLines }
}
