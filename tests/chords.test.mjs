import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chromium } from 'playwright-core'
import { graphemes, seedChart } from '../src/chords/chart.js'
import { parseChord, transposeChord } from '../src/chords/notation.js'

test('transposition handles qualities, extensions, altered tones, slash basses and notation', () => {
  for (const [original, shifted] of [
    ['C', 'D'], ['Cm', 'Dm'], ['Cdim7', 'Ddim7'], ['Caug', 'Daug'],
    ['Csus4', 'Dsus4'], ['C7', 'D7'], ['Cmaj13', 'Dmaj13'], ['C7(b9,#11)', 'D7(b9,#11)'],
    ['C6/9', 'D6/9'], ['Cø7/G', 'Dø7/A'], ['F#m7b5/C#', 'G#m7b5/D#'], ['B♭m7/E♭', 'Cm7/F'],
  ]) {
    assert.ok(parseChord(original), original)
    assert.equal(transposeChord(original, 2), shifted)
    assert.equal(transposeChord(original, 0), original)
  }
  assert.equal(transposeChord('C/E', 1, 'F'), 'Db/F')
  assert.equal(transposeChord('C/E', 1, 'D'), 'C#/F')
  assert.equal(transposeChord('C/E', -1), 'B/D#')
  assert.equal(transposeChord('Hsus4', 5), 'Hsus4')
  assert.equal(parseChord('Chello'), null)
})

test('Nepali graphemes and old screenshot positions map without rewriting lyrics', () => {
  const text = 'क्षि कि आँ'
  assert.deepEqual(graphemes(text).map(({ text }) => text), ['क्षि', ' ', 'कि', ' ', 'आँ'])
  const song = { lyrics: [text], score: {
    sourceText: 'Am   G\n' + text,
    chordLines: [{ line: 1, chords: [{ column: 1, symbol: 'Am' }, { column: 6, symbol: 'G' }] }],
  } }
  assert.deepEqual(seedChart(song).entries.map(({ line, position, symbol }) => [line, position, symbol]), [
    [0, 0, 'Am'], [0, 2, 'G'],
  ])
  assert.deepEqual(song.lyrics, [text])
})

test('Chrome aligns editable chords at grapheme anchors for touch, mouse, wraps and font changes', { timeout: 45_000 }, async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true })
    const page = await context.newPage()
    const base = process.env.ANUGRAHA_TEST_URL ?? 'http://localhost:5173'
    await page.goto(base + '/category/chorus/song/bihan-ko-jyoti')
    const originalLyrics = await page.locator('.lyrics').textContent()
    await page.getByRole('button', { name: 'Edit chords', exact: true }).click()
    const field = page.getByLabel('Original chord symbol')
    await field.fill('C/E')
    await page.getByRole('button', { name: 'Add chord', exact: true }).click()
    const marker = page.locator('.chord-marker').first()
    const button = page.getByRole('button', { name: 'Edit chord C/E', exact: true })
    await button.waitFor()
    await page.getByRole('button', { name: 'Move chord right' }).click()
    assert.equal(await marker.getAttribute('data-position'), '1')
    await page.getByRole('button', { name: 'Undo', exact: true }).click()
    assert.equal(await marker.getAttribute('data-position'), '0')

    const glyphRect = (position) => page.locator('.chord-lyric').first().evaluate((element, position) => {
      const node = element.firstChild
      const { index, segment } = [...new Intl.Segmenter('ne', { granularity: 'grapheme' }).segment(node.textContent)][position]
      const range = globalThis.document.createRange()
      range.setStart(node, index)
      range.setEnd(node, index + segment.length)
      const rect = range.getBoundingClientRect()
      return { x: rect.left, y: rect.top, height: rect.height }
    }, position)

    async function dragTo(from, to, touch) {
      await button.scrollIntoViewIfNeeded()
      const origin = await button.boundingBox()
      const source = await glyphRect(from)
      const target = await glyphRect(to)
      const x = Math.round(origin.x + origin.width / 2)
      const y = Math.round(origin.y + origin.height / 2)
      const nextX = Math.round(x + target.x - source.x)
      const nextY = Math.round(y + target.y - source.y)
      if (touch) {
        const cdp = await context.newCDPSession(page)
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: nextX, y: nextY }] })
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
        await cdp.detach()
      } else {
        await page.mouse.move(x, y)
        await page.mouse.down()
        await page.mouse.move(nextX, nextY, { steps: 4 })
        await page.mouse.up()
      }
      await page.locator(`.chord-marker[data-position="${to}"]`).waitFor()
    }

    await dragTo(0, 3, true)
    await dragTo(3, 5, false)
    await page.setViewportSize({ width: 320, height: 800 })
    for (let i = 0; i < 6; i++) await page.getByRole('button', { name: 'Increase lyrics font size' }).click()
    await page.waitForFunction(() => {
      const glyph = globalThis.document.querySelector('.chord-lyric')
      return globalThis.getComputedStyle(glyph).fontSize === '34px'
    })
    await page.waitForFunction(() => {
      const lyric = globalThis.document.querySelector('.chord-lyric')
      const anchor = globalThis.document.querySelector('.chord-anchor').getBoundingClientRect()
      const node = lyric.firstChild
      const { index, segment } = [...new Intl.Segmenter('ne', { granularity: 'grapheme' }).segment(node.textContent)][5]
      const range = globalThis.document.createRange()
      range.setStart(node, index)
      range.setEnd(node, index + segment.length)
      const glyph = range.getBoundingClientRect()
      return Math.abs(anchor.x - glyph.x) < 2 && Math.abs(anchor.y + 4 - glyph.y) < 2
    })
    assert.ok(await page.evaluate(() => globalThis.document.documentElement.scrollWidth <= globalThis.innerWidth))
    const firstGlyph = await glyphRect(0)
    const last = Number(await page.locator('.chord-lyric').first().evaluate((element) =>
      [...new Intl.Segmenter('ne', { granularity: 'grapheme' }).segment(element.textContent)].length - 1,
    ))
    const lastGlyph = await glyphRect(last)
    assert.ok(lastGlyph.y > firstGlyph.y, 'The large Nepali line wraps at 320 px.')
    await dragTo(5, last, false)

    await button.click()
    assert.equal(await field.inputValue(), 'C/E')
    await field.fill('F#m7/C#')
    await page.getByRole('button', { name: 'Update chord' }).click()
    await page.getByLabel('Original key', { exact: true }).selectOption('C#')
    await page.getByRole('button', { name: 'Transpose up one semitone' }).click()
    await page.getByRole('button', { name: 'Edit chord Gm7/D', exact: true }).waitFor()
    await page.getByRole('button', { name: 'Reset transposition' }).click()
    await page.getByRole('button', { name: 'Edit chord F#m7/C#', exact: true }).waitFor()
    await page.getByRole('button', { name: 'Delete chord' }).click()
    assert.equal(await marker.count(), 0)
    await page.getByRole('button', { name: 'Undo', exact: true }).click()
    await page.getByRole('button', { name: 'Edit chord F#m7/C#', exact: true }).waitFor()
    assert.equal(await marker.getAttribute('data-position'), String(last))
    await page.getByRole('button', { name: 'Exit chord editing' }).click()
    assert.equal(await page.locator('.lyrics').textContent(), originalLyrics)
  } finally {
    await browser.close()
  }
})
