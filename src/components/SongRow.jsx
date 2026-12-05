import { fmt } from '../lib/supabase'
import { usePlayer } from '../context/PlayerContext'
export default function SongRow({ s, list, i, children }) {
  const p = usePlayer()
  const cur = p.song?.id === s.id
  return (
    <div className={'row' + (cur ? ' cur' : '')}>
      <button className="pl" onClick={() => p.play(list, i)} aria-label={`Play ${s.title}`}>{cur && p.playing ? '♪' : '▶'}</button>
      <div className="meta"><b>{s.title}</b><small>{[s.artist, s.album].filter(Boolean).join(' · ') || 'Unknown artist'}</small></div>
      <span className="dur">{fmt(s.duration)}</span>
      <div className="acts">{children}</div>
    </div>
  )
}
