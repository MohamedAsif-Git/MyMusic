import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import SongRow from '../components/SongRow'
export default function Library() {
  const [songs, setSongs] = useState([]); const [lists, setLists] = useState([]); const [q, setQ] = useState(''); const [loading, setLoading] = useState(true)
  const load = async () => {
    const [a, b] = await Promise.all([
      supabase.from('songs').select('*').order('created_at', { ascending: false }),
      supabase.from('playlists').select('id,name,mood').order('name')])
    setSongs(a.data || []); setLists(b.data || []); setLoading(false)
  }
  useEffect(() => { load() }, [])
  const shown = songs.filter(s => [s.title, s.artist, s.album].join(' ').toLowerCase().includes(q.toLowerCase()))
  const addTo = async (pid, sid) => {
    if (!pid) return
    const { error } = await supabase.from('playlist_songs').upsert({ playlist_id: pid, song_id: sid })
    alert(error ? error.message : 'Added to mood')
  }
  const del = async (s) => {
    if (!confirm(`Delete "${s.title}"?`)) return
    await supabase.storage.from('songs').remove([s.file_path])
    await supabase.from('songs').delete().eq('id', s.id); load()
  }
  return (<>
    <h2>Library</h2>
    <input className="search" placeholder="Search title, artist or album" value={q} onChange={e => setQ(e.target.value)} />
    {loading ? <p className="empty">Loading…</p> : !shown.length
      ? <p className="empty">{songs.length ? 'No songs match your search.' : 'No songs yet. Add your first one on the Upload page.'}</p>
      : shown.map((s, i) => (
        <SongRow key={s.id} s={s} list={shown} i={i}>
          <select defaultValue="" onChange={e => { addTo(e.target.value, s.id); e.target.value = '' }} aria-label="Add to mood">
            <option value="">+ Mood</option>{lists.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <button className="ghost" onClick={() => del(s)}>Delete</button>
        </SongRow>))}
  </>)
}
