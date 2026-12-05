import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import SongRow from '../components/SongRow'
import { usePlayer } from '../context/PlayerContext'
const MOODS = ['Chill', 'Focus', 'Workout', 'Party', 'Romantic', 'Sad', 'Road trip']
export function Playlists() {
  const [lists, setLists] = useState([]); const [name, setName] = useState('')
  const load = async () => setLists((await supabase.from('playlists').select('*').order('created_at')).data || [])
  useEffect(() => { load() }, [])
  const create = async (n) => { if (!n.trim()) return; await supabase.from('playlists').insert({ name: n.trim(), mood: n.trim() }); setName(''); load() }
  return (<>
    <h2>Moods</h2>
    <div className="chips">{MOODS.map(m => <button key={m} className="chip" onClick={() => create(m)}>+ {m}</button>)}</div>
    <form className="inline" onSubmit={e => { e.preventDefault(); create(name) }}>
      <input placeholder="Or name your own mood" value={name} onChange={e => setName(e.target.value)} /><button className="primary">Create</button>
    </form>
    <div className="grid">{lists.map(l => <Link key={l.id} to={`/playlists/${l.id}`} className="tile">{l.name}</Link>)}</div>
    {!lists.length && <p className="empty">No moods yet. Tap a mood above to create one.</p>}
  </>)
}
export function PlaylistDetail() {
  const { id } = useParams(); const p = usePlayer()
  const [pl, setPl] = useState(null); const [songs, setSongs] = useState([])
  const load = async () => {
    setPl((await supabase.from('playlists').select('*').eq('id', id).single()).data)
    const { data } = await supabase.from('playlist_songs').select('songs(*)').eq('playlist_id', id).order('added_at')
    setSongs((data || []).map(r => r.songs).filter(Boolean))
  }
  useEffect(() => { load() }, [id])
  const remove = async (sid) => { await supabase.from('playlist_songs').delete().match({ playlist_id: id, song_id: sid }); load() }
  const del = async () => { if (confirm('Delete this mood playlist? Songs stay in your library.')) { await supabase.from('playlists').delete().eq('id', id); history.back() } }
  return (<>
    <Link to="/playlists" className="back">← Moods</Link>
    <h2>{pl?.name}</h2>
    <div className="inline"><button className="primary" disabled={!songs.length} onClick={() => p.play(songs, 0)}>Play all</button>
      <button className="ghost" onClick={del}>Delete mood</button></div>
    {!songs.length ? <p className="empty">Empty. Use “+ Mood” on a song in your Library to add it here.</p>
      : songs.map((s, i) => <SongRow key={s.id} s={s} list={songs} i={i}><button className="ghost" onClick={() => remove(s.id)}>Remove</button></SongRow>)}
  </>)
}
