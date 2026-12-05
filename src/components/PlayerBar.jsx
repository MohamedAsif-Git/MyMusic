import { usePlayer } from '../context/PlayerContext'
import { fmt } from '../lib/supabase'
export default function PlayerBar() {
  const p = usePlayer()
  if (!p.song) return <footer className="player idle">Pick a song to start listening</footer>
  return (
    <footer className="player">
      <div className="now"><div className="art">{p.song.title[0]}</div>
        <div><b>{p.song.title}</b><small>{p.song.artist || 'Unknown artist'}</small></div></div>
      <div className="ctrl">
        <div className="btns">
          <button className={p.shuffle ? 'on' : ''} onClick={() => p.setShuffle(!p.shuffle)} aria-label="Shuffle">⇄</button>
          <button onClick={p.prev} aria-label="Previous">⏮</button>
          <button className="big" onClick={p.toggle} aria-label={p.playing ? 'Pause' : 'Play'}>{p.playing ? '⏸' : '▶'}</button>
          <button onClick={p.next} aria-label="Next">⏭</button>
          <button className={p.repeat !== 'off' ? 'on' : ''} onClick={p.cycleRepeat} aria-label="Repeat">{p.repeat === 'one' ? '↻1' : '↻'}</button>
        </div>
        <div className="seek"><span>{fmt(p.time.cur)}</span>
          <input type="range" min="0" max={p.time.dur || 0} step="1" value={p.time.cur} onChange={e => p.seek(+e.target.value)} />
          <span>{fmt(p.time.dur)}</span></div>
      </div>
      <div className="vol">🔈<input type="range" min="0" max="1" step="0.05" value={p.volume} onChange={e => p.setVolume(+e.target.value)} /></div>
    </footer>
  )
}
