import { useEffect, useRef, useState } from 'react'
import { checkScreenshot, prepareScreenshot } from '../ocr/screenshot.js'
import { splitTranscription } from '../ocr/transcription.js'

export default function ScreenshotImport({ onUse, onClose }) {
  const [selection, setSelection] = useState(null)
  const [keepAllLines, setKeepAllLines] = useState(true)
  const [reading, setReading] = useState(false)
  const [progress, setProgress] = useState(null)
  const [transcription, setTranscription] = useState(null)
  const [error, setError] = useState('')
  const active = useRef(null)
  const pickerVersion = useRef(0)
  const preview = selection?.url

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  useEffect(() => () => {
    active.current?.abort()
    pickerVersion.current += 1
  }, [])

  async function selectImage(event) {
    const [file] = event.currentTarget.files
    event.currentTarget.value = ''
    if (!file) return

    const version = ++pickerVersion.current
    setSelection(null)
    setTranscription(null)
    setError('')
    try {
      await checkScreenshot(file)
      if (version === pickerVersion.current) setSelection({ file, url: URL.createObjectURL(file) })
    } catch (problem) {
      if (version === pickerVersion.current) setError(problem.message)
    }
  }

  async function recognize() {
    const controller = new AbortController()
    active.current = controller
    setReading(true)
    setProgress(null)
    setError('')

    try {
      const image = await prepareScreenshot(selection.file)
      controller.signal.throwIfAborted()
      const { recognizeScreenshot } = await import('../ocr/recognizeScreenshot.js')
      const text = await recognizeScreenshot(image, controller.signal, ({ status, progress: fraction }) => {
        if (!controller.signal.aborted && status === 'recognizing text') setProgress(fraction)
      })

      if (text.trim()) setTranscription(text)
      else setError('No text was recognised. Retry with a sharper screenshot or enter the song manually.')
    } catch (problem) {
      if (!controller.signal.aborted) setError(problem.message)
    } finally {
      if (active.current === controller) {
        active.current = null
        setReading(false)
      }
    }
  }

  function stopRecognition() {
    active.current?.abort()
    active.current = null
    setReading(false)
    setProgress(null)
    setError('')
  }

  function closeImport() {
    stopRecognition()
    pickerVersion.current += 1
    onClose()
  }

  function useText() {
    const reviewed = splitTranscription(transcription, keepAllLines)
    if (!reviewed.lyrics) {
      setError('Add at least one lyric line to the reviewed text before continuing.')
      return
    }
    onUse(reviewed)
  }

  return (
    <section className="screenshot-import" aria-labelledby="import-heading">
      <h2 id="import-heading">Import Screenshot</h2>
      <label>
        Screenshot image
        <input type="file" accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp" onChange={selectImage} disabled={reading} />
      </label>
      {preview && (
        <img
          className="screenshot-preview"
          src={preview}
          alt="Selected song screenshot"
          onError={() => {
            setSelection(null)
            setError('This image could not be opened. Try another PNG, JPEG, or WebP.')
          }}
        />
      )}
      {reading && (
        <div className="recognition-progress">
          <span role="status">{progress === null ? 'Preparing recognition…' : 'Recognising text…'}</span>
          <progress aria-label="Recognition progress" max={1} value={progress ?? undefined} />
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      {transcription !== null && (
        <label>
          Reviewed text
          <textarea spellCheck={false} value={transcription} onChange={(event) => setTranscription(event.target.value)} rows={9} disabled={reading} />
        </label>
      )}
      {transcription !== null && (
        <>
          <p className="secondary-text">Mixed lines stay intact. Lines containing only multiple likely chords are set aside unless you keep them as lyrics.</p>
          <label className="keep-ocr-lines">
            <input type="checkbox" checked={keepAllLines} onChange={(event) => setKeepAllLines(event.target.checked)} />
            Keep every line as lyrics
          </label>
        </>
      )}
      <div className="collection-actions">
        {selection && !reading && (
          <button className="control" type="button" onClick={recognize}>
            {error || transcription !== null ? 'Retry Recognition' : 'Recognise Text'}
          </button>
        )}
        {reading && <button className="control" type="button" onClick={stopRecognition}>Stop Recognition</button>}
        {transcription !== null && !reading && (
          <button className="control" type="button" onClick={useText}>Use Reviewed Text</button>
        )}
        <button className="control" type="button" onClick={closeImport}>Cancel Import</button>
      </div>
    </section>
  )
}
