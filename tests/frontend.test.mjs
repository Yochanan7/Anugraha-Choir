import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chromium } from 'playwright-core'
import { getChristmasSongs } from '../src/data/christmasSongs.js'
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
  const targets = await page.locator('header button, main a, main button, main input, main select, main textarea').evaluateAll((controls) =>
    controls.map((control) => {
      const { width, height } = control.getBoundingClientRect()
      return { label: control.textContent.trim(), width, height }
    }),
  )
  assert.ok(targets.length > 0)
  for (const { label, width, height } of targets) {
    assert.ok(width >= 48 && height >= 48, `${label} has a ${width} × ${height}px target on ${page.url()}`)
  }
}

test('Anugraha Choir frontend in Chrome', { timeout: 90_000 }, async (suite) => {
  const browser = await chromium.launch({ channel: 'chrome' })
  suite.after(() => browser.close())

  async function visitTestPage(context, run) {
    const page = await browser.newPage({ baseURL, timezoneId: 'America/Los_Angeles' })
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
      await page.getByRole('link', { name: 'Saturday Song', exact: true }).click()
      assert.equal(new URL(page.url()).pathname, '/saturday')
      await heading(page, 'Anugraha Choir')
      assert.deepEqual(await page.locator('.category-list a').allTextContents(), [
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

        await page.getByRole('link', { name: 'Back to Saturday Song' }).click()
        await heading(page, 'Anugraha Choir')
        assert.equal(new URL(page.url()).pathname, '/saturday')
      }

      assert.equal(seenIds.size, 15)
      await page.getByRole('link', { name: 'Back to Home' }).click()
      await page.getByRole('link', { name: 'Saturday Song', exact: true }).waitFor()
    })
  })

  await suite.test('Christmas cards, sorting, direct links, scripture and history', async (t) => {
    await visitTestPage(t, async (page) => {
      await page.goto('/')
      await heading(page, 'Anugraha Choir')
      assert.deepEqual(await page.getByRole('link').evaluateAll((links) =>
        links.map((link) => link.getAttribute('href')),
      ), ['/christmas', '/saturday'])

      await page.getByRole('link', { name: 'Christmas Song', exact: true }).click()
      await heading(page, 'Christmas Song')
      const titles = await page.locator('.song-list a').allTextContents()
      assert.deepEqual(titles, ['आशाको बिहान', 'चरवाहाको खुसी', 'बेथलेहेमको रात'])
      assert.deepEqual(await page.evaluate((names) =>
        [...names].reverse().sort(new Intl.Collator('ne-NP').compare), titles,
      ), titles)

      const saturdayTitles = categories.flatMap(({ slug }) => getSongsByCategory(slug).map(({ title }) => title))
      assert.ok(titles.every((title) => !saturdayTitles.includes(title)))

      for (const song of getChristmasSongs()) {
        await page.getByRole('link', { name: song.title, exact: true }).click()
        await heading(page, song.title)
        assert.equal(new URL(page.url()).pathname, `/christmas/song/${song.id}`)
        assert.deepEqual(await page.locator('.lyrics p').allTextContents(), song.lyrics)
        assert.equal(await page.locator('.scripture-panel').isVisible(), false)
        await page.getByRole('button', { name: 'View Scripture' }).click()
        await page.getByText('नमुना नेपाली भावार्थ').waitFor()
        assert.equal(await page.getByText(song.scriptures[0].text).isVisible(), true)
        await page.getByRole('link', { name: 'Back to Christmas Song' }).click()
        await heading(page, 'Christmas Song')
      }

      await page.goBack()
      await heading(page, 'बेथलेहेमको रात')
      assert.equal(await page.locator('.scripture-panel').isVisible(), false)
      await page.goForward()
      await heading(page, 'Christmas Song')
      await page.goto('/christmas/song/aashako-bihan')
      await heading(page, 'आशाको बिहान')
      await page.goto('/christmas/song/bihan-ko-jyoti')
      await heading(page, 'Page not found')
      await page.getByRole('link', { name: 'Back to Christmas Song' }).click()
      await heading(page, 'Christmas Song')
    })
  })

  await suite.test('calendar cards refresh at Kathmandu midnight and resume while offline', async (t) => {
    await visitTestPage(t, async (page) => {
      await page.clock.install({ time: new Date('2026-12-24T18:12:50.000Z') })
      await page.clock.pauseAt(new Date('2026-12-24T18:13:00.000Z'))
      await page.goto('/')
      await page.getByText('0 days · 0 hours · 2 minutes').waitFor()
      assert.equal(await page.locator('#saturday-date').getAttribute('datetime'), '2026-12-26')

      await page.context().setOffline(true)
      await page.clock.runFor(60_000)
      await page.getByText('0 days · 0 hours · 1 minute').waitFor()
      await page.clock.runFor(60_000)
      await page.getByText('Merry Christmas!', { exact: true }).waitFor()

      await page.evaluate(() => {
        const browserDocument = globalThis.document
        Object.defineProperty(browserDocument, 'hidden', { value: true, configurable: true })
        browserDocument.dispatchEvent(new Event('visibilitychange'))
      })
      await page.clock.setSystemTime(new Date('2026-12-26T18:15:00.000Z'))
      assert.equal(await page.locator('#saturday-date').getAttribute('datetime'), '2026-12-26')
      await page.evaluate(() => {
        const browserDocument = globalThis.document
        Reflect.deleteProperty(browserDocument, 'hidden')
        browserDocument.dispatchEvent(new Event('visibilitychange'))
      })
      await page.locator('time[datetime="2027-01-02"]').waitFor()
      await page.getByText('363 days · 0 hours · 0 minutes').waitFor()
      await page.context().setOffline(false)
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
        assert.equal(await page.locator(':focus').getAttribute('aria-label'), 'Song library menu')
        await page.keyboard.press('Tab')
        assert.equal(await page.locator(':focus').getAttribute('aria-label'), 'Dark mode')
        await page.keyboard.press('Tab')
        const focused = page.locator('a:focus-visible')
        assert.equal(await focused.getAttribute('href'), '/christmas')
        assert.equal(await focused.evaluate((link) => globalThis.getComputedStyle(link).outlineStyle), 'solid')

        await page.keyboard.press('Enter')
        await heading(page, 'Christmas Song')
        await assertNoHorizontalOverflow(page)
        await assertTouchTargets(page)
        await page.getByRole('link', { name: 'आशाको बिहान' }).click()
        await heading(page, 'आशाको बिहान')
        await assertNoHorizontalOverflow(page)
        await assertTouchTargets(page)
        await page.getByRole('button', { name: 'View Scripture' }).click()
        await assertNoHorizontalOverflow(page)

        await page.goto('/')
        await page.getByRole('link', { name: 'Saturday Song', exact: true }).click()
        const chorus = page.getByRole('link', { name: 'Chorus', exact: true })
        await chorus.waitFor()
        await heading(page, 'Anugraha Choir')
        await assertNoHorizontalOverflow(page)
        await assertTouchTargets(page)
        await chorus.click()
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

  await suite.test('song search matches partial Nepali and English titles while preserving Christmas order', async (t) => {
    await visitTestPage(t, async (page) => {
      await page.goto('/')
      await heading(page, 'Anugraha Choir')
      assert.equal(await page.getByRole('searchbox').count(), 0)

      await page.goto('/category/chorus')
      const search = page.getByRole('searchbox', { name: 'Search songs' })
      const rows = page.locator('.song-list a')
      await search.fill('ज्यो')
      assert.deepEqual(await rows.allTextContents(), ['बिहानको ज्योति'])
      await search.fill('  LIGHT ')
      assert.deepEqual(await rows.allTextContents(), ['बिहानको ज्योति'])
      await search.fill('xyz123')
      await page.getByText('No songs match your search.').waitFor()
      assert.equal(await rows.count(), 0)

      await page.goto('/christmas')
      await search.fill('को')
      assert.deepEqual(await rows.allTextContents(), ['आशाको बिहान', 'चरवाहाको खुसी', 'बेथलेहेमको रात'])
      await search.fill('bethLEHem')
      assert.deepEqual(await rows.allTextContents(), ['बेथलेहेमको रात'])
      await search.clear()
      assert.deepEqual(await rows.allTextContents(), ['आशाको बिहान', 'चरवाहाको खुसी', 'बेथलेहेमको रात'])
    })
  })

  await suite.test('lyrics size starts at 22px, adjusts in 2px steps, clamps and persists across collections', async (t) => {
    await visitTestPage(t, async (page) => {
      await page.setViewportSize({ width: 320, height: 720 })
      await page.goto('/category/chorus/song/bihan-ko-jyoti')
      const lyrics = page.locator('.lyrics')
      const decrease = page.getByRole('button', { name: 'Decrease lyrics font size' })
      const increase = page.getByRole('button', { name: 'Increase lyrics font size' })
      const size = () => lyrics.evaluate((element) => globalThis.getComputedStyle(element).fontSize)
      assert.equal(await size(), '22px')
      await decrease.click()
      assert.equal(await size(), '20px')
      await decrease.click()
      await decrease.click()
      assert.equal(await size(), '16px')
      assert.equal(await decrease.isDisabled(), true)
      for (let count = 0; count < 9; count++) await increase.click()
      assert.equal(await size(), '34px')
      assert.equal(await increase.isDisabled(), true)
      await assertNoHorizontalOverflow(page)
      assert.equal(await page.locator('.scripture-panel').isVisible(), false)
      await page.getByRole('button', { name: 'View Scripture' }).click()
      assert.equal(await page.locator('.scripture-panel').isVisible(), true)
      await page.reload()
      assert.equal(await size(), '34px')
      await page.goto('/christmas/song/aashako-bihan')
      assert.equal(await size(), '34px')
    })
  })

  await suite.test('theme follows the device until toggled and persists on every route', async (t) => {
    await visitTestPage(t, async (page) => {
      await page.emulateMedia({ colorScheme: 'dark' })
      await page.goto('/')
      const toggle = page.getByRole('button', { name: 'Dark mode' })
      const theme = page.locator('html')
      assert.equal(await toggle.getAttribute('aria-pressed'), 'true')
      assert.equal(await theme.getAttribute('data-theme'), 'dark')
      await page.emulateMedia({ colorScheme: 'light' })
      await page.locator('html[data-theme="light"]').waitFor({ state: 'attached' })
      await toggle.click()
      assert.equal(await theme.getAttribute('data-theme'), 'dark')
      await page.reload()
      assert.equal(await theme.getAttribute('data-theme'), 'dark')
      await page.goto('/category/chorus/song/bihan-ko-jyoti')
      assert.equal(await theme.getAttribute('data-theme'), 'dark')
      const link = page.getByRole('link', { name: 'Back to Chorus' })
      assert.equal(await link.evaluate((element) => globalThis.getComputedStyle(element).color), 'rgb(242, 242, 242)')
      await toggle.click()
      await page.emulateMedia({ colorScheme: 'dark' })
      await page.reload()
      assert.equal(await theme.getAttribute('data-theme'), 'light')
    })
  })

  await suite.test('previous Saturdays display dated, isolated five-category collections', async (t) => {
    await visitTestPage(t, async (page) => {
      await page.goto('/saturday')
      await page.getByRole('link', { name: 'Previous Saturdays', exact: true }).click()
      await heading(page, 'Previous Saturdays')
      const dates = page.locator('.song-list time')
      assert.deepEqual(await dates.evaluateAll((times) =>
        times.map(({ dateTime, textContent }) => [dateTime, textContent]),
      ), [['2024-04-20', 'वैशाख ८ गते'], ['2024-04-13', 'वैशाख १ गते']])
      await page.getByRole('link', { name: 'वैशाख ८ गते' }).click()
      await heading(page, 'वैशाख ८ गते')
      assert.equal(await page.locator('.category-list a').count(), 5)
      await page.getByRole('link', { name: 'Chorus', exact: true }).click()
      await heading(page, 'Chorus')
      const rows = page.locator('.song-list a')
      assert.deepEqual(await rows.allTextContents(), ['बिहानको ज्योति'])
      await rows.first().click()
      await heading(page, 'बिहानको ज्योति')
      assert.equal(await page.locator('.scripture-panel').isVisible(), false)
      await page.getByRole('link', { name: 'Back to Chorus' }).click()
      await heading(page, 'Chorus')
      await page.getByRole('link', { name: 'Back to archived collection' }).click()
      await heading(page, 'वैशाख ८ गते')
      await page.goto('/saturday/previous/demo-2024-04-13/category/chorus')
      await heading(page, 'Chorus')
      assert.deepEqual(await rows.allTextContents(), ['एउटै स्वर'])
      await page.goto('/saturday/previous/demo-2024-04-13/category/chorus/song/bihan-ko-jyoti')
      await heading(page, 'Page not found')
      await page.goto('/category/chorus')
      await heading(page, 'Chorus')
      assert.equal(await rows.count(), 3)
    })
  })

  await suite.test('song form validates, cancels, and saves multiline songs to the selected collection only', async (t) => {
    await visitTestPage(t, async (page) => {
      const title = page.getByLabel('Song title')
      const category = page.getByLabel('Category', { exact: true })
      const lyrics = 'पहिलो हरफ\nदोस्रो हरफ\n\nअर्को पद'
      const scripture = 'पहिलो वाक्य\nदोस्रो वाक्य'
      const save = page.getByRole('button', { name: 'Save' })
      const rows = page.locator('.song-list a')

      await page.setViewportSize({ width: 320, height: 720 })
      await page.goto('/category/chorus')
      await page.getByRole('link', { name: 'Add Song' }).click()
      await heading(page, 'Add Song')
      assert.equal(await category.inputValue(), 'chorus')
      await assertNoHorizontalOverflow(page)
      await assertTouchTargets(page)
      await save.click()
      assert.equal(await page.locator(':focus').getAttribute('name'), 'title')
      await title.fill('   ')
      await page.getByLabel('Nepali lyrics').fill(lyrics)
      await page.getByLabel('Bible scripture reference').fill('यूहन्ना ३:१६')
      await page.getByLabel('Related Nepali scripture text').fill(scripture)
      await save.click()
      assert.equal(await page.getByRole('alert').textContent(), 'Enter a value for song title.')

      await title.fill('स्थानीय आराधना')
      await save.click()
      await heading(page, 'Chorus')
      await page.reload()
      const created = page.getByRole('link', { name: 'स्थानीय आराधना' })
      const songUrl = await created.getAttribute('href')
      await created.click()
      await heading(page, 'स्थानीय आराधना')
      assert.equal(await page.locator('.lyrics p').textContent(), lyrics)
      await page.getByRole('button', { name: 'View Scripture' }).click()
      assert.equal(await page.locator('.scripture-text').textContent(), scripture)
      await page.goto(songUrl)
      await heading(page, 'स्थानीय आराधना')
      assert.equal(await page.locator('.scripture-panel').isVisible(), false)
      await page.goto('/saturday/previous/demo-2024-04-20/category/chorus')
      await heading(page, 'Chorus')
      assert.deepEqual(await rows.allTextContents(), ['बिहानको ज्योति'])

      await page.goto('/christmas')
      await page.getByRole('link', { name: 'Add Song' }).click()
      await heading(page, 'Add Song')
      await title.fill('बचत नगर्ने गीत')
      await page.getByRole('link', { name: 'Cancel' }).click()
      await heading(page, 'Christmas Song')
      assert.equal(await rows.count(), 3)

      await page.getByRole('link', { name: 'Add Song' }).click()
      await heading(page, 'Add Song')
      assert.equal(await category.inputValue(), 'christmas')
      await title.fill('उज्यालोको चाड')
      await page.getByLabel('Nepali lyrics').fill(lyrics)
      await page.getByLabel('Bible scripture reference').fill('लूका २:७')
      await page.getByLabel('Related Nepali scripture text').fill(scripture)
      await save.click()
      await heading(page, 'Christmas Song')
      await page.reload()
      await heading(page, 'Christmas Song')
      assert.deepEqual(await rows.allTextContents(), [
        'आशाको बिहान', 'उज्यालोको चाड', 'चरवाहाको खुसी', 'बेथलेहेमको रात',
      ])
      await page.goto('/category/chorus')
      assert.equal(await page.getByRole('link', { name: 'उज्यालोको चाड' }).count(), 0)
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
