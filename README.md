# Anugraha Choir

A React and Vite frontend for Anugraha Choir. The home screen links to Christmas Song and Saturday Song. Saturday Song has five categories and 15 temporary demonstration songs in `src/data/songs.js`. Christmas Song has three separate demonstration songs in `src/data/christmasSongs.js`. All sample lyrics are original illustrative Nepali content. Each song includes a related passage with a labelled illustrative Nepali paraphrase. These paraphrases are for demonstration and are not verified NNRV quotations.

## Architecture and operating scope

Anugraha Choir is a private, non-commercial ministry application for 10–12 choir members. The target operating cost is zero. Keep the frontend lightweight and maintainable with React, Vite, plain CSS, and a small dependency set. Avoid paid services, commercial dependencies, and infrastructure intended for larger deployments.

- Keep catalogue data access in `src/data/` and separate from the reading views. Preserve stable category slugs and song IDs so a future free-tier database can supply the same catalogue fields and links.
- Keep the production build static. When hosting is approved, require HTTPS and an SPA fallback to `index.html` so direct category and song links work. Confirm the free tier and access controls for the private choir before publishing.
- Preserve stable song URLs and keep lyrics and scripture usable as standalone text so a future PWA can install and offer saved songs for offline reading.

Hosting, database integration, and authentication are deferred pending Product Owner approval.

## Future offline reading and synchronisation

Choir members have internet access at home during the week and generally lack it at church on Saturdays. The first release with offline support should cover this workflow.

- Provide online song creation and editing. Propagate changes to connected choir members in near real time.
- During online use, automatically cache the app and the choir catalogue, including each song's lyrics and related scripture. Members should be able to reopen the app, browse categories, and read cached songs and scripture at church without opening each song in advance.
- Show when the local catalogue last synchronised successfully. Refresh it automatically when connectivity returns, and keep the previous readable copy if a refresh fails.

Shared song creation and editing will require connectivity in the first connected release. PWA installation, offline caching, synchronisation, and editing are deferred. The current Add Song form saves a demonstration copy in this browser or app installation only. Keep the future design lightweight for 10–12 members on budget Android phones, with zero operating cost as the target.

## Target devices and performance

Prioritise Chrome on budget and mid-range Android phones with 4 GB RAM (approximately NPR 20,000–60,000), starting at a 320 CSS px viewport. Keep the initial compressed download below 500 KB, visible controls at least 48 × 48 CSS px, and long lyrics in the natural document flow. Use system fonts with Devanagari fallbacks and avoid external font requests, heavy media, animations, and background work.

Check production payload sizes with `npm run build`. For mobile performance checks, use Chrome with an Android viewport, a cold cache, network throttling, and CPU slowdown. Desktop emulation does not measure memory use or scrolling performance on a 4 GB Android phone.

## Worship collections and dates

- `/` opens the collection cards, `/saturday` opens the five Saturday categories, and `/christmas` opens the Nepali-alphabetised Christmas list.
- Saturday category and song URLs remain `/category/:categorySlug` and `/category/:categorySlug/song/:songId`. Christmas songs use `/christmas/song/:songId`.
- `/saturday/previous` lists demonstration sessions from newest to oldest. Each session stores a fixed Gregorian date and its own song IDs in `src/data/pastSaturdays.js` and has separate category and reading URLs.
- Both date cards use the device clock in Asia/Kathmandu. They update at minute boundaries while visible and refresh when the app returns to the foreground. Calendar calculations run locally after the app loads.
- The MIT-licensed, dependency-free [calendar converter](https://github.com/remotemerge/nepali-date-converter) uses Bikram Sambat month-length tables for BS 1975–2099 (AD 1918-04-13 to 2043-04-13). An unsupported date displays an unavailable message. `getWorshipDate` accepts a Gregorian `YYYY-MM-DD` override for a future scheduled worship session.

## Local development

Run `npm ci` to install the locked dependencies, then `npm run dev` to start Vite.

Run `npm run lint` to check the source and `npm run build` to generate the production files in `dist/`.

## Manual frontend checks

1. Open Saturday Song → Chorus. In **Search songs**, type `ज्यो`, then `morning light`, then `xyz123`. Confirm the first two find बिहानको ज्योति and the third displays the empty result message. Try a partial title in Christmas Song and clear the search to check alphabetic order.
2. Open any song and use **A−** and **A+**. Check that lyrics resize in 2 px steps from the 22 px default, stop at 16 px and 34 px, and keep the chosen size after a reload. Check **View Scripture** and **Hide Scripture**.
3. In a fresh browser profile, check that the app follows the device's light or dark preference. Use the sun/moon button and reload to verify the explicit choice persists.
4. Open Saturday Song → **Previous Saturdays**. Open both dated demonstration collections and compare their Chorus lists to the current Chorus list. Check that back links return to the same dated collection.
5. Open **Add Song** in a Saturday category and in Christmas Song. Attempt to save with a blank field, then enter a title, category, multiline Nepali lyrics, Bible reference, and Nepali scripture text. Save and reload the corresponding list, then open the song and its scripture. Use **Cancel** on a separate entry and confirm it was discarded.

Local songs are stored with `localStorage` on this browser origin or app installation. They are separate from archived demonstrations and are not shared across devices. Clearing site or app data also clears locally added songs and preferences.

## Browser tests

With Vite running and Google Chrome installed, run `npm run build` before `npm test`. The test runner uses `playwright-core` to drive installed Chrome and uses the production `dist/` for OCR checks. Set `ANUGRAHA_TEST_URL` if the Vite development server uses an address other than `http://localhost:5173`.

The suite covers the built-in songs, search, reader font controls, theme persistence, archive isolation, local creation, deterministic calendar boundaries, in-page calendar updates while offline, direct URLs and browser history, scripture disclosure, keyboard focus, and layouts at 320, 375, 390, 440, 768, and 1440 px. A test supplies temporary browser-only fixtures for an empty category and a long song without scripture.

## Screenshot-to-song import

Open **Add Song → Import Screenshot** and choose a PNG, JPEG, or WebP up to 15 MB. Select **Recognise Text**, review the result line by line, and correct lyrics and likely chord symbols before choosing **Use Reviewed Text**. Fill in the title and category, check the lyrics, and select **Save**. Scripture is optional for imports. If provided, enter both the reference and the text.

Use **Stop Recognition** to stop the current scan, **Retry Recognition** to scan the same image again, or **Cancel Import** to return to the existing draft. Recognition and form review never save automatically. The image stays on the device and is discarded when the import closes. **Keep every line as lyrics** is on by default. Turn it off to set aside lines containing only multiple likely chords. Mixed lyric lines always remain intact. The saved song retains the original reviewed transcription and a separate chart.

## Chord editing and transposition

Choose **Edit imported chords** before saving an import, or **Edit chords** on a saved song. Pick a lyric line and enter an original chord symbol to add it. Tap a chord above the lyrics to edit it. Drag it on the same lyric line or use the arrow buttons to move it one grapheme at a time. The **Select chord** menu can reach labels that overlap on small screens. **Undo** reverses changes made during the current editing session. If you change the draft lyrics after adjusting chords, review their placement again before saving.

Set the original key and use **−** or **+** to shift all recognised symbols by one semitone, including slash-chord bass notes. **Reset transposition** restores the original key and chord spellings. Unknown symbols stay visible and are skipped during transposition. Saved-song changes persist locally, and transposition never rewrites lyrics or original chord symbols.

Tesseract.js 7 runs locally in a lazy-loaded worker. The Vite build includes the worker, the LSTM WebAssembly core variants, and the compressed English and Nepali models. The models are from [Tesseract tessdata_fast 4.1.0](https://github.com/tesseract-ocr/tessdata_fast/tree/4.1.0) under the Apache 2.0 licence. The distribution includes the OCR licences and loads one WebAssembly variant per recognition. The assets are included in `dist/` for Capacitor packaging. Desktop browser tests use a test-only installed-asset cache with networking disabled. The normal hosted web app still requires the host to load files that are unavailable locally.
