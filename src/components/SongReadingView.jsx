import BackButton from './BackButton.jsx'
import ScriptureSection from './ScriptureSection.jsx'
import '../styles/song.css'

export default function SongReadingView({ song, backTo, backLabel }) {
  return (
    <main className="reading-layout">
      <BackButton to={backTo}>{backLabel}</BackButton>
      <article lang="ne">
        <h1 tabIndex={-1} className="song-title">{song.title}</h1>
        <div className="lyrics">
          {song.lyrics.map((stanza, index) => <p key={index}>{stanza}</p>)}
        </div>
      </article>
      <ScriptureSection key={song.id} scriptures={song.scriptures} />
    </main>
  )
}
