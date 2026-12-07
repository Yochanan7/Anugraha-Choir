import { useId, useState } from 'react'
import { BookOpen } from 'lucide-react'

export default function ScriptureSection({ scriptures }) {
  const [expanded, setExpanded] = useState(false)
  const sectionId = useId()
  const headingId = useId()

  if (!scriptures?.length) return null

  return (
    <div className="scripture">
      <button
        type="button"
        className="control scripture-toggle"
        aria-expanded={expanded}
        aria-controls={sectionId}
        onClick={() => setExpanded(!expanded)}
      >
        <BookOpen size={20} aria-hidden="true" />
        {expanded ? 'Hide Scripture' : 'View Scripture'}
      </button>
      <section
        id={sectionId}
        className="scripture-panel"
        aria-labelledby={headingId}
        hidden={!expanded}
        lang="ne"
      >
        <h2 id={headingId}>सम्बन्धित धर्मशास्त्र</h2>
        {scriptures.map(({ id, reference, text, label }) => (
          <div className="scripture-entry" key={id}>
            <h3>{reference}</h3>
            <p className="secondary-text scripture-label">{label}</p>
            <p className="scripture-text">{text}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
