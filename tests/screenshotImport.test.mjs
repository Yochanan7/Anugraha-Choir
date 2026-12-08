import assert from 'node:assert/strict'
import { readFile, readdir, mkdtemp, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const fixtures = fileURLToPath(new URL('./fixtures/ocr/', import.meta.url))
const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.gz': 'application/gzip',
}
const waitForText = (page) => page.getByLabel('Reviewed text').waitFor({ timeout: 20_000 })
const importButton = (page) => page.getByRole('button', { name: 'Import Screenshot' })

test('production screenshot import in Chrome', { timeout: 110_000 }, async (suite) => {
  const files = (await readdir(dist, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map(({ parentPath, name }) => join(parentPath, name).slice(dist.length))
  const assetPaths = new Set(files.map((file) => '/' + file))
  assert.ok(assetPaths.has('/ocr/lang/nep.traineddata.gz'), 'Run npm run build before the OCR tests.')

  // The test-only worker models locally installed app assets. It is never shipped.
  const offlineFixture = `
    const name = 'locally-installed-test-assets';
    const files = ${JSON.stringify([...assetPaths])};
    self.addEventListener('install', event => {
      event.waitUntil(caches.open(name).then(cache => cache.addAll(files)).then(() => self.skipWaiting()));
    });
    self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
    self.addEventListener('fetch', event => {
      const path = new URL(event.request.url).pathname;
      if (event.request.mode === 'navigate' || files.includes(path)) {
        event.respondWith(caches.open(name).then(cache => cache.match(event.request.mode === 'navigate' ? '/index.html' : path)));
      }
    });
  `

  let modelResponse = null
  const requests = []
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname
    requests.push(path)

    if (path === '/test-installed-assets.js') {
      response.writeHead(200, { 'Content-Type': 'text/javascript' }).end(offlineFixture)
      return
    }
    if (path === '/ocr/lang/nep.traineddata.gz' && modelResponse && !await modelResponse()) {
      response.writeHead(503).end()
      return
    }
    const asset = assetPaths.has(path) ? path : '/index.html'
    try {
      const source = await readFile(join(dist, asset))
      response.writeHead(200, { 'Content-Type': mimeTypes[extname(asset)] ?? 'text/plain' }).end(source)
    } catch {
      response.writeHead(404).end()
    }
  })
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  suite.after(() => new Promise((resolve) => server.close(resolve)))
  const origin = `http://127.0.0.1:${server.address().port}`
  const profile = await mkdtemp(join(tmpdir(), 'anugraha-ocr-'))
  suite.after(() => rm(profile, { recursive: true, force: true }))
  const browserOptions = {
    channel: 'chrome',
    viewport: { width: 320, height: 740 },
    args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'],
  }
  let savedPath

  await suite.test('lazy loading, invalid files, cancellation and recovery after model failure', async () => {
    const browser = await chromium.launch(browserOptions)
    try {
      const page = await browser.newPage({ viewport: browserOptions.viewport })
      await page.goto(`${origin}/songs/new?category=chorus`)
      await importButton(page).click()
      assert.ok(!requests.some((path) => path.startsWith('/ocr/') || path.includes('recognitionWorker')))
      const picker = page.getByLabel('Screenshot image')
      await picker.setInputFiles({ name: 'bad.png', mimeType: 'image/png', buffer: Buffer.from('not an image') })
      await page.getByText('Choose a valid PNG, JPEG, or WebP image.').waitFor()
      await picker.setInputFiles({
        name: 'broken.png', mimeType: 'image/png',
        buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0]),
      })
      await page.getByText('This image could not be opened. Try another PNG, JPEG, or WebP.').waitFor()
      await picker.setInputFiles(join(fixtures, 'mixed.webp'))
      await page.getByRole('img', { name: 'Selected song screenshot' }).waitFor()

      let releaseModel
      let requestStarted
      const started = new Promise((resolve) => { requestStarted = resolve })
      modelResponse = () => new Promise((resolve) => {
        releaseModel = () => resolve(true)
        requestStarted()
      })
      await page.getByRole('button', { name: 'Recognise Text' }).click()
      try {
        await page.getByRole('progressbar', { name: 'Recognition progress' }).waitFor()
        await Promise.race([started, page.getByRole('alert').waitFor({ timeout: 8000 })
          .then(async () => assert.fail(await page.getByRole('alert').textContent()))])
        await page.getByRole('button', { name: 'Stop Recognition' }).click()
      } finally {
        releaseModel?.()
        modelResponse = null
      }
      assert.equal(await page.getByRole('progressbar').count(), 0)
      assert.equal(await page.getByLabel('Reviewed text').count(), 0)

      modelResponse = async () => false
      await page.getByRole('button', { name: 'Recognise Text' }).click()
      try {
        await page.getByText(/Recognition could not start or finish/).waitFor({ timeout: 12_000 })
      } finally {
        modelResponse = null
      }

      await page.getByRole('button', { name: 'Retry Recognition' }).click()
      await waitForText(page)
      await page.getByRole('button', { name: 'Cancel Import' }).click()
      assert.equal(await page.getByLabel('Nepali lyrics').inputValue(), '')
    } finally {
      await browser.close()
    }
  })

  await suite.test('Nepali PNG, chord JPEG and mixed WebP run offline from local assets and save only after review', async () => {
    const context = await chromium.launchPersistentContext(profile, browserOptions)
    try {
      const page = context.pages()[0]
      await page.goto(`${origin}/songs/new?category=chorus`)
      await page.evaluate(async () => {
        await globalThis.navigator.serviceWorker.register('/test-installed-assets.js')
        await globalThis.navigator.serviceWorker.ready
      })
      await page.waitForFunction(() => globalThis.navigator.serviceWorker.controller !== null)
      const requestCount = requests.length
      await context.setOffline(true)
      await page.reload()
      assert.equal(await page.evaluate(() => globalThis.navigator.onLine), false)
      await importButton(page).click()

      const recognize = async (name) => {
        await page.getByLabel('Screenshot image').setInputFiles(join(fixtures, name))
        await page.getByRole('button', { name: 'Recognise Text' }).click()
        await waitForText(page)
        return page.getByLabel('Reviewed text').inputValue()
      }
      assert.match(await recognize('nepali.png'), /मेरो मनमा शान्ति छ\nयेशूको प्रेम सधैँ रहन्छ/)
      const chords = await recognize('chords.jpg')
      assert.match(chords, /\bAm\b.*\bG\b/)
      assert.match(chords, /\bD\b.*\bF\b.*\bEm\b/)
      const mixed = await recognize('mixed.webp')
      assert.match(mixed, /\bAm\b.*\bG\b[^\n]*\nमेरो मनमा शान्ति छ/)
      assert.match(mixed, /\bEm\b\nयेशूको प्रेम सधैँ रहन्छ/)
      assert.ok(await page.evaluate(() => globalThis.document.documentElement.scrollWidth <= globalThis.innerWidth))
      assert.equal(await page.getByRole('button', { name: 'Save', exact: true }).isVisible(), false)

      const reviewed = 'Am        G        C\nमेरो मनमा शान्ति छ\n\nD         F        Em\nसच्याइएको गीत'
      await page.getByLabel('Reviewed text').fill(reviewed)
      assert.equal(await page.getByRole('checkbox', { name: 'Keep every line as lyrics' }).isChecked(), true)
      await page.getByRole('checkbox', { name: 'Keep every line as lyrics' }).uncheck()
      await page.getByRole('button', { name: 'Use Reviewed Text' }).click()
      assert.equal(await page.getByLabel('Nepali lyrics').inputValue(), 'मेरो मनमा शान्ति छ\n\nसच्याइएको गीत')
      assert.equal(await page.getByLabel('Bible scripture reference').inputValue(), '')
      const storageKey = 'anugraha-choir.local-songs.v1'
      assert.equal(await page.evaluate((key) => globalThis.localStorage.getItem(key), storageKey), null)
      await page.getByRole('button', { name: 'Edit imported chords' }).click()
      await page.getByRole('button', { name: 'Edit chord Am', exact: true }).click()
      await page.getByLabel('Original chord symbol').fill('Am/G')
      await page.getByRole('button', { name: 'Update chord' }).click()
      await page.getByRole('button', { name: 'Done editing chords' }).click()
      await page.getByLabel('Song title').fill('सच्याइएको गीत')
      await page.getByRole('button', { name: 'Save', exact: true }).click()
      const link = page.getByRole('link', { name: 'सच्याइएको गीत' })
      savedPath = await link.getAttribute('href')
      const [saved] = await page.evaluate((key) => JSON.parse(globalThis.localStorage.getItem(key)), storageKey)
      assert.deepEqual(saved.scriptures, [])
      assert.equal(saved.chordChart.entries[0].symbol, 'Am/G')
      assert.equal(saved.score.sourceText, reviewed)
      assert.deepEqual(saved.score.chordLines.map(({ line, chords }) => [line, chords]), [
        [1, [{ column: 1, symbol: 'Am' }, { column: 11, symbol: 'G' }, { column: 20, symbol: 'C' }]],
        [4, [{ column: 1, symbol: 'D' }, { column: 11, symbol: 'F' }, { column: 20, symbol: 'Em' }]],
      ])
      await link.click()
      await page.getByRole('button', { name: 'Edit chords', exact: true }).click()
      await page.getByRole('button', { name: 'Transpose up one semitone' }).click()
      await page.getByRole('button', { name: 'Edit chord A#m/G#', exact: true }).waitFor()
      const uncachedRequests = requests.slice(requestCount).filter((path) => path !== '/test-installed-assets.js')
      assert.deepEqual(uncachedRequests, [], 'Offline OCR must not fetch app or model assets from the server.')
    } finally {
      await context.close()
    }
  })

  await suite.test('an imported song survives a browser restart and reads without connectivity', async () => {
    assert.ok(savedPath)
    const context = await chromium.launchPersistentContext(profile, { ...browserOptions, offline: true })
    try {
      const page = context.pages()[0]
      await page.goto(origin + savedPath)
      assert.equal(await page.evaluate(() => globalThis.navigator.onLine), false)
      await page.getByRole('heading', { name: 'सच्याइएको गीत' }).waitFor()
      assert.equal(await page.locator('.lyrics').textContent(), 'मेरो मनमा शान्ति छ\n\nसच्याइएको गीत')
      assert.equal(await page.getByRole('button', { name: 'View Scripture' }).count(), 0)
      await page.getByRole('button', { name: 'Edit chords', exact: true }).click()
      await page.getByRole('button', { name: 'Edit chord A#m/G#', exact: true }).waitFor()
      await page.getByRole('button', { name: 'Reset transposition' }).click()
      await page.getByRole('button', { name: 'Edit chord Am/G', exact: true }).waitFor()
    } finally {
      await context.close()
    }
  })
})
