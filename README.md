# Anugraha Choir

A React and Vite frontend for Anugraha Choir. The home screen links to five choir categories. Each category contains three temporary demonstration songs with original illustrative Nepali lyrics. The sample catalogue lives in `src/data/songs.js`. Each song includes a related passage with a labelled illustrative Nepali paraphrase. These paraphrases are for demonstration and are not verified NNRV quotations.

## Local development

Run `npm ci` to install the locked dependencies, then `npm run dev` to start Vite.

Run `npm run lint` to check the source and `npm run build` to generate the production files in `dist/`.

## Browser tests

With Vite running and Google Chrome installed, run `npm test`. The suite uses Node's built-in test runner and the test-only `playwright-core` dependency to drive installed Chrome. It does not download a separate browser. Set `ANUGRAHA_TEST_URL` if Vite uses an address other than `http://localhost:5173`.

The suite covers category filtering, direct URLs and browser history, all 15 songs, scripture disclosure, keyboard focus, and layouts at 320, 375, 390, 440, 768, and 1440 px. A test supplies temporary browser-only fixtures for an empty category and a long song without scripture.
