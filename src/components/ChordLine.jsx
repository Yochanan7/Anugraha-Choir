import { useLayoutEffect, useRef, useState } from 'react'
import { transposeChord } from '../chords/notation.js'

export default function ChordLine({ line, segments, chords, chart, selectedId, onSelect, onActivate, onMove, fontSize }) {
  const row = useRef(null)
  const drag = useRef(null)
  const skipClick = useRef(false)
  const [positions, setPositions] = useState([])
  const [preview, setPreview] = useState(null)

  useLayoutEffect(() => {
    const element = row.current
    const text = element.querySelector('.chord-lyric').firstChild
    const measure = () => {
      const origin = element.getBoundingClientRect()
      const range = document.createRange()
      setPositions(segments.map(({ text: value, index }) => {
        range.setStart(text, index)
        range.setEnd(text, index + value.length)
        const rect = range.getBoundingClientRect()
        return { x: rect.left - origin.left, y: rect.top - origin.top, height: rect.height }
      }))
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    const initial = requestAnimationFrame(measure)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(initial)
    }
  }, [line, segments, fontSize])

  function start(event, entry) {
    if (event.button !== 0) return
    skipClick.current = false
    event.currentTarget.setPointerCapture(event.pointerId)
    const origin = row.current.getBoundingClientRect()
    const anchor = positions[entry.position]
    drag.current = {
      id: entry.id, x: event.clientX, y: event.clientY, position: entry.position, moved: false,
      offsetX: event.clientX - origin.left - anchor.x,
      offsetY: event.clientY - origin.top - anchor.y - anchor.height / 2,
    }
    onSelect(entry.id)
  }

  function move(event) {
    const active = drag.current
    if (!active || (!active.moved && Math.hypot(event.clientX - active.x, event.clientY - active.y) < 5)) return
    active.moved = true
    const origin = row.current.getBoundingClientRect()
    const x = event.clientX - origin.left - active.offsetX
    const y = event.clientY - origin.top - active.offsetY
    let closest = Infinity
    positions.forEach((position, index) => {
      const rowDistance = Math.max(position.y - y, y - position.y - position.height, 0)
      const distance = rowDistance * (origin.width + 1) + Math.abs(position.x - x)
      if (distance < closest) {
        closest = distance
        active.position = index
      }
    })
    setPreview({ id: active.id, position: active.position })
  }

  function finish(commit) {
    const active = drag.current
    drag.current = null
    setPreview(null)
    if (commit && active?.moved) {
      skipClick.current = true
      onMove(active.id, active.position)
    }
  }

  return (
    <div className="chord-line" ref={row}>
      <div className="chord-lyric" lang="ne">{line || '\u00a0'}</div>
      {chords.map((entry) => {
        const position = preview?.id === entry.id ? preview.position : entry.position
        const point = positions[position]
        if (!point) return null
        const symbol = transposeChord(entry.symbol, chart.semitones, chart.originalKey)
        return (
          <div
            key={entry.id}
            className="chord-marker"
            style={{ '--anchor-x': `${point.x}px`, '--anchor-y': `${point.y}px` }}
            data-position={position}
          >
            <span className="chord-anchor" aria-hidden="true" />
            <button
              type="button"
              className="chord-tag"
              aria-label={`Edit chord ${symbol}`}
              aria-pressed={entry.id === selectedId}
              onClick={(event) => {
                if (!skipClick.current || event.detail === 0) onActivate(entry.id)
                skipClick.current = false
              }}
              onPointerDown={(event) => start(event, entry)}
              onPointerMove={move}
              onPointerUp={() => finish(true)}
              onPointerCancel={() => finish(false)}
              onLostPointerCapture={() => { if (drag.current) finish(false) }}
            >{symbol}</button>
          </div>
        )
      })}
    </div>
  )
}
