// Match likely chord symbols, retaining the reviewed line and column for future use.
const chordSymbol = /^[A-G][#b♯♭]?(?:(?:maj|min|dim|aug|sus|add|m|M|°|ø|Δ)?\d{0,2})(?:sus[24]|add\d{1,2}|[#b♯♭]\d{1,2})?(?:\/[A-G][#b♯♭]?)?$/

export function splitTranscription(text) {
  const sourceText = text.replace(/\r\n?/g, '\n')
  const lyrics = []
  const chordLines = []

  for (const [index, line] of sourceText.split('\n').entries()) {
    const tokens = [...line.matchAll(/\[[^\]\s]+\]|\([^()\s]+\)|[^\s|[\]()]+/g)]
    const candidates = tokens.filter(([token]) => chordSymbol.test(token.replace(/^[[(]|[\])]$/g, '')))
    const chordOnly = candidates.length > 0 && candidates.length === tokens.length
    const nepaliLine = /\p{Script=Devanagari}/u.test(line)
    const matches = candidates.filter(([token]) => chordOnly || nepaliLine || /^[[(]/.test(token))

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

    if (!chordOnly) {
      let lyricLine = line
      for (const { 0: token, index: offset } of matches.reverse()) {
        lyricLine = lyricLine.slice(0, offset) + lyricLine.slice(offset + token.length)
      }
      lyrics.push(matches.length ? lyricLine.trim().replace(/[ \t]{2,}/g, ' ') : lyricLine)
    }
  }

  return { lyrics: lyrics.join('\n').trim(), sourceText, chordLines }
}
