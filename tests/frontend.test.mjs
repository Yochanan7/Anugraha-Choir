import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chromium } from 'playwright-core'
import { categories } from '../src/data/categories.js'
import { getSongById, getSongsByCategory } from '../src/data/songs.js'

const baseURL = process.env.ANUGRAHA_TEST_URL ?? 'http://localhost:5173'
const widths = [320, 375, 390, 440, 768, 1440]

function categoryPath(slug) {
  return `/category/${slug}`
}

function songPath(song) {
  return `${categoryPath(song.categorySlug)}/song/${song.id}`
}

async function heading(page, name) {
  await page.getByRole('heading', { level: 1, name, exact: true }).waitFor()
}

async function assertNoHorizontalOverflow(page) {
  const { width, scrollWidth } = await page.evaluate(() => ({
    width: globalThis.innerWidth,
    scrollWidth: globalThis.document.documentElement.scrollWidth,
  }))
  assert.ok(scrollWidth <= width, `Horizontal overflow at ${width}px on ${page.url()}`)
}

async function assertTouchTargets(page) {
  for (const control of await page.locator('main a, main button').all()) {
    const box = await control.boundingBox()
    assert.ok(box?.width >= 48 && box?.height >= 48, `Touch target below 48px on ${page.url()}`)
  }
}

test('Anugraha Choir frontend in Chrome', { timeout: 90_000 }, async (suite) => {
  const browser = await chromium.launch({ channel: 'chrome' })
  suite.after(() => browser.close())

  async function visitTestPage(context, run) {
    const page = await browser.newPage({ baseURL })
    const errors = []

    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') {
        errors.push(`${message.text()} (${message.location().url})`)
      }
    })

    try {
      await run(page)
      assert.deepEqual(errors, [], `Browser errors in ${context.name}`)
    } finally {
      await page.close()
    }
  }

  await suite.test('five categories filter correctly and all 15 songs render their own lyrics', async (t) => {
    await visitTestPage(t, async (page) => {
      const seenIds = new Set()
      await page.goto('/')
      await heading(page, 'Anugraha Choir')
      assert.deepEqual(await page.locator('main a').allTextContents(), [
        'Chorus', 'Bhajan', 'Worship Song', 'Bheti', 'Closing Hymn',
      ])

      for (const { slug, label } of categories) {
        await page.getByRole('link', { name: label, exact: true }).click()
        await heading(page, label)
        assert.equal(new URL(page.url()).pathname, categoryPath(slug))

        const songs = getSongsByCategory(slug)
        assert.equal(songs.length, 3)
        const rows = page.locator('.song-list a')
        assert.deepEqual(await rows.allTextContents(), songs.map(({ title }) => title))

        for (const song of songs) {
          assert.equal(song.categorySlug, slug)
          assert.ok(!seenIds.has(song.id))
          seenIds.add(song.id)
          assert.match(song.title, /\p{Script=Devanagari}/u)

          await page.getByRole('link', { name: song.title, exact: true }).click()
          await heading(page, song.title)
          assert.equal(new URL(page.url()).pathname, songPath(song))
          assert.equal(await page.locator('article').getAttribute('lang'), 'ne')
          assert.deepEqual(await page.locator('.lyrics p').allTextContents(), song.lyrics)
          assert.equal(await page.getByRole('button', { name: 'View Scripture' }).count(), 1)

          await page.getByRole('link', { name: `Back to ${label}` }).click()
          await heading(page, label)
        }

        await page.getByRole('link', { name: 'Back to Home' }).click()
        await heading(page, 'Anugraha Choir')
      }

      assert.equal(seenIds.size, 15)
    })
  })

  await suite.test('scripture opens and closes accessibly and resets across songs and history', async (t) => {
    await visitTestPage(t, async (page) => {
      const [first, second] = getSongsByCategory('chorus')
      await page.goto(categoryPath('chorus'))
      await heading(page, 'Chorus')
      await page.getByRole('link', { name: first.title }).click()
      await heading(page, first.title)

      const toggle = page.locator('.scripture-toggle')
      const panel = page.locator('.scripture-panel')
      const lyrics = page.locator('.lyrics')
      assert.equal(await toggle.textContent(), 'View Scripture')
      assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
      assert.equal(await toggle.getAttribute('aria-controls'), await panel.getAttribute('id'))
      assert.equal(await panel.isVisible(), false)
      assert.equal(await lyrics.isVisible(), true)

      await toggle.focus()
      await page.keyboard.press('Space')
      assert.equal(await toggle.textContent(), 'Hide Scripture')
      assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
      assert.equal(await panel.isVisible(), true)
      assert.equal(await lyrics.isVisible(), true)
      for (const { reference, text, label } of first.scriptures) {
        assert.ok(await panel.getByRole('heading', { name: reference }).isVisible())
        assert.ok(await panel.getByText(text, { exact: true }).isVisible())
        assert.ok(await panel.getByText(label, { exact: true }).isVisible())
      }

      await page.keyboard.press('Enter')
      assert.equal(await toggle.textContent(), 'View Scripture')
      assert.equal(await panel.isVisible(), false)
      assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
      await toggle.click()

      await page.goBack()
      await heading(page, 'Chorus')
      await page.goForward()
      await heading(page, first.title)
      assert.equal(await panel.isVisible(), false)

      await toggle.click()
      await page.getByRole('link', { name: 'Back to Chorus' }).click()
      await page.getByRole('link', { name: second.title }).click()
      await heading(page, second.title)
      assert.equal(await toggle.textContent(), 'View Scripture')
      assert.equal(await panel.isVisible(), false)
    })
  })

  await suite.test('direct URLs, unknown paths, and mismatched song categories recover', async (t) => {
    await visitTestPage(t, async (page) => {
      const song = getSongById('bhajan', 'nirab-prarthana')
      await page.goto(songPath(song))
      await heading(page, song.title)
      await page.getByRole('link', { name: 'Back to Bhajan' }).click()
      await heading(page, 'Bhajan')

      for (const path of ['/no-such-page', '/category/unknown', '/category/unknown/song/missing']) {
        await page.goto(path)
        await heading(page, 'Page not found')
        await page.getByRole('link', { name: 'Back to Home' }).click()
        await heading(page, 'Anugraha Choir')
      }

      for (const id of ['missing', song.id]) {
        await page.goto(`/category/chorus/song/${id}`)
        await heading(page, 'Page not found')
        await page.getByRole('link', { name: 'Back to Chorus' }).click()
        await heading(page, 'Chorus')
      }
    })
  })

  await suite.test('home, lists, lyrics and scripture fit all six widths with visible focus', async (t) => {
    await visitTestPage(t, async (page) => {
      for (const width of widths) {
        await page.setViewportSize({ width, height: 720 })
        await page.goto('/')
        await heading(page, 'Anugraha Choir')
        await assertNoHorizontalOverflow(page)
        await assertTouchTargets(page)
        await page.keyboard.press('Tab')
        const focused = page.locator('a:focus-visible')
        assert.equal(await focused.textContent(), 'Chorus')
        assert.equal(await focused.evaluate((link) => globalThis.getComputedStyle(link).outlineStyle), 'solid')

        await page.keyboard.press('Enter')
        await heading(page, 'Chorus')
        assert.equal(await page.locator(':focus').textContent(), 'Chorus')
        await assertNoHorizontalOverflow(page)
        await assertTouchTargets(page)

        await page.getByRole('link', { name: 'बिहानको ज्योति' }).click()
        await heading(page, 'बिहानको ज्योति')
        await assertNoHorizontalOverflow(page)
        await assertTouchTargets(page)
        const stanza = page.locator('.lyrics p').first()
        assert.equal(await stanza.evaluate((element) => globalThis.getComputedStyle(element).whiteSpace), 'pre-line')
        await page.getByRole('button', { name: 'View Scripture' }).click()
        await assertNoHorizontalOverflow(page)
      }
    })
  })

  await suite.test('empty categories, long lyrics and songs without scripture render safely', async (t) => {
    await visitTestPage(t, async (page) => {
      const song = getSongById('chorus', 'bihan-ko-jyoti')
      const longSong = {
        ...song,
        lyrics: Array.from({ length: 24 }, (_, index) => `${song.lyrics[index % song.lyrics.length]}\n${index + 1}`),
        scriptures: [],
      }

      // Replace the dev-server data module in this page only to exercise edge cases.
      await page.route(/\/src\/data\/songs\.js(?:\?|$)/, (route) => route.fulfill({
        contentType: 'text/javascript',
        body: `
          const song = ${JSON.stringify(longSong)};
          export const getSongsByCategory = (slug) => slug === song.categorySlug ? [song] : [];
          export const getSongById = (slug, id) =>
            slug === song.categorySlug && id === song.id ? song : undefined;
        `,
      }))

      await page.setViewportSize({ width: 320, height: 600 })
      await page.goto(categoryPath('bhajan'))
      await heading(page, 'Bhajan')
      assert.ok(await page.getByText('No songs are available in this category yet.').isVisible())

      await page.goto(songPath(longSong))
      await heading(page, longSong.title)
      await assertNoHorizontalOverflow(page)
      assert.equal(await page.locator('.lyrics p').count(), longSong.lyrics.length)
      assert.equal(await page.getByRole('button', { name: 'View Scripture' }).count(), 0)

      const lastStanza = page.locator('.lyrics p').last()
      await lastStanza.scrollIntoViewIfNeeded()
      assert.ok(await page.evaluate(() => globalThis.scrollY > 0))
      const { bottom } = await lastStanza.evaluate((element) => element.getBoundingClientRect().toJSON())
      assert.ok(bottom <= 600)
    })
  })
})
