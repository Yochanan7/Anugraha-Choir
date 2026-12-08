import assert from 'node:assert/strict'
import { test } from 'node:test'
import { splitTranscription } from '../src/ocr/transcription.js'
import { checkScreenshot } from '../src/ocr/screenshot.js'

test('transcription keeps edited lyric breaks and records chords at reviewed lines and columns', () => {
  const source = '  Am     G/B | C#m7\r\nमेरो [D] मनमा शान्ति छ\r\n\r\nA song of hope\r\n[F♯m7] आज हामी गाउँछौँ'
  const { lyrics, sourceText, chordLines } = splitTranscription(source)
  assert.equal(lyrics, 'मेरो [D] मनमा शान्ति छ\n\nA song of hope\n[F♯m7] आज हामी गाउँछौँ')
  assert.equal(sourceText, source.replaceAll('\r\n', '\n'))
  assert.deepEqual(chordLines.map(({ line, chords }) => [line, chords]), [
    [1, [{ symbol: 'Am', column: 3 }, { symbol: 'G/B', column: 10 }, { symbol: 'C#m7', column: 16 }]],
    [2, [{ symbol: 'D', column: 6 }]],
    [5, [{ symbol: 'F♯m7', column: 1 }]],
  ])
  assert.equal(splitTranscription(source, true).lyrics, source.replaceAll('\r\n', '\n').trim())
  assert.equal(splitTranscription('A\nAm\nमेरो A मन').lyrics, 'A\nAm\nमेरो A मन')
})

test('file signatures are checked independently of filenames and MIME types', async () => {
  const pngSignature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])
  await checkScreenshot(new Blob([pngSignature]))
  await checkScreenshot(new Blob([new Uint8Array([255, 216, 255])]))
  await checkScreenshot(new Blob(['RIFF0000WEBP']))
  await assert.rejects(checkScreenshot(new Blob(['fake'], { type: 'image/png' })), /valid PNG, JPEG, or WebP/)
  await assert.rejects(checkScreenshot(new Blob([new Uint8Array(16 * 1024 * 1024)])), /15 MB/)
})
