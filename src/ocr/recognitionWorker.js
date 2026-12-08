import Tesseract from 'tesseract.js/dist/tesseract.esm.min.js'

self.onmessage = async ({ data: { image, assets } }) => {
  let worker
  const reportError = () => self.postMessage({ type: 'error' })

  try {
    worker = await Tesseract.createWorker('nep+eng', Tesseract.OEM.LSTM_ONLY, {
      workerPath: new URL('worker.min.js', assets).href,
      corePath: new URL('core/', assets).href,
      langPath: new URL('lang/', assets).href,
      workerBlobURL: false,
      cacheMethod: 'none',
      errorHandler: reportError,
      logger: ({ status, progress }) => self.postMessage({ type: 'progress', status, progress }),
    })
    await worker.setParameters({
      tessedit_pageseg_mode: Tesseract.PSM.SINGLE_BLOCK,
      preserve_interword_spaces: '1',
    })
    const { data } = await worker.recognize(image)
    self.postMessage({ type: 'result', text: data.text.trimEnd() })
  } catch {
    reportError()
  } finally {
    await worker?.terminate()
  }
}
