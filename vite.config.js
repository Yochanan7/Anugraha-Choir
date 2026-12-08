import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const require = createRequire(import.meta.url)
const requireFromTesseract = createRequire(require.resolve('tesseract.js/package.json'))

function localOcrAssets() {
  const assets = new Map([
    ['ocr/worker.min.js', require.resolve('tesseract.js/dist/worker.min.js')],
    ['ocr/worker.min.js.LICENSE.txt', require.resolve('tesseract.js/dist/worker.min.js.LICENSE.txt')],
    ['ocr/tesseract.min.js.LICENSE.txt', require.resolve('tesseract.js/dist/tesseract.min.js.LICENSE.txt')],
    ['ocr/Tesseract.js.LICENSE.md', require.resolve('tesseract.js/LICENSE.md')],
    ['ocr/core/LICENSE', requireFromTesseract.resolve('tesseract.js-core/LICENSE')],
  ])

  // Tesseract chooses one LSTM core based on the WebView's WebAssembly support.
  for (const variant of ['lstm', 'simd-lstm', 'relaxedsimd-lstm']) {
    const file = `tesseract-core-${variant}.wasm.js`
    assets.set(`ocr/core/${file}`, requireFromTesseract.resolve(`tesseract.js-core/${file}`))
  }

  return {
    name: 'local-ocr-assets',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const url = request.url?.split('?')[0]
        const file = assets.get(url?.slice(server.config.base.length))
        if (!file) return next()

        try {
          const source = await readFile(file)
          response.setHeader('Content-Type', file.endsWith('.js') ? 'text/javascript' : 'text/plain')
          response.end(source)
        } catch (error) {
          next(error)
        }
      })
    },
    async generateBundle() {
      for (const [fileName, path] of assets) {
        this.emitFile({ type: 'asset', fileName, source: await readFile(path) })
      }
    },
  }
}

export default defineConfig({
  devtools: false,
  plugins: [react(), localOcrAssets()],
})
