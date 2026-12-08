const failure = 'Recognition could not start or finish. Retry, or choose a clearer image. If it keeps failing, check that this copy of the app includes the OCR assets.'

export async function recognizeScreenshot(image, signal, onProgress) {
  signal.throwIfAborted()

  // This worker owns Tesseract's worker, so cancelling also stops model loading.
  const worker = new Worker(new URL('./recognitionWorker.js', import.meta.url), { type: 'module' })
  const assets = new URL(`${import.meta.env.BASE_URL}ocr/`, window.location.href).href
  let timeout
  let abort

  try {
    return await new Promise((resolve, reject) => {
      abort = () => reject(signal.reason)
      signal.addEventListener('abort', abort, { once: true })
      timeout = window.setTimeout(() => reject(new Error('Recognition took too long. Retry with a smaller or clearer screenshot.')), 120_000)

      worker.onerror = () => reject(new Error(failure))
      worker.onmessage = ({ data }) => {
        if (data.type === 'progress') onProgress(data)
        if (data.type === 'result') resolve(data.text)
        if (data.type === 'error') reject(new Error(failure))
      }
      worker.postMessage({ image, assets })
    })
  } finally {
    window.clearTimeout(timeout)
    signal.removeEventListener('abort', abort)
    worker.terminate()
  }
}
