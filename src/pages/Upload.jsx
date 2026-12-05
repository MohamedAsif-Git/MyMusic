import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
const readMeta = (file) => new Promise(res => {
  const a = new Audio(URL.createObjectURL(file))
  a.onloadedmetadata = () => { res(Math.round(a.duration) || null); URL.revokeObjectURL(a.src) }
  a.onerror = () => res(null)
})
export default function Upload() {
  const [items, setItems] = useState([]); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('')
  const nav = useNavigate()
  const pick = async (e) => {
    const files = [...e.target.files].filter(f => f.type.startsWith('audio/') || /\.(mp3|m4a|flac|wav|ogg)$/i.test(f.name))
    setItems(await Promise.all(files.map(async f => ({ file: f, title: f.name.replace(/\.[^.]+$/, ''), artist: '', album: '', duration: await readMeta(f), state: 'ready' }))))
  }
  const edit = (i, k, v) => setItems(x => x.map((it, j) => j === i ? { ...it, [k]: v } : it))
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setMsg('')
    const { data: { user } } = await supabase.auth.getUser()
    for (let i = 0; i < items.length; i++) {
      const it = items[i]; edit(i, 'state', 'uploading')
      const path = `${user.id}/${crypto.randomUUID()}-${it.file.name.replace(/[^\w.\-]/g, '_')}`
      const up = await supabase.storage.from('songs').upload(path, it.file, { contentType: it.file.type || 'audio/mpeg' })
      if (up.error) { edit(i, 'state', 'Failed: ' + up.error.message); continue }
      const ins = await supabase.from('songs').insert({ title: it.title, artist: it.artist || null, album: it.album || null, duration: it.duration, file_path: path })
      if (ins.error) { await supabase.storage.from('songs').remove([path]); edit(i, 'state', 'Failed: ' + ins.error.message); continue }
      edit(i, 'state', 'done')
    }
    setBusy(false); setMsg('Finished. Check the status of each file below.')
  }
  const allDone = items.length && items.every(i => i.state === 'done')
  return (<>
    <h2>Upload songs</h2>
    <form onSubmit={submit} className="upload">
      <label className="drop">Choose audio files (MP3, M4A, FLAC, WAV, OGG)
        <input type="file" accept="audio/*" multiple onChange={pick} disabled={busy} /></label>
      {items.map((it, i) => (
        <div className="uitem" key={i}>
          <input value={it.title} onChange={e => edit(i, 'title', e.target.value)} placeholder="Title" required />
          <input value={it.artist} onChange={e => edit(i, 'artist', e.target.value)} placeholder="Artist" />
          <input value={it.album} onChange={e => edit(i, 'album', e.target.value)} placeholder="Album" />
          <small className={it.state === 'done' ? 'ok' : it.state.startsWith('Failed') ? 'err' : ''}>{it.state === 'ready' ? it.file.name : it.state}</small>
        </div>))}
      {!!items.length && !allDone && <button className="primary" disabled={busy}>{busy ? 'Uploading…' : `Upload ${items.length} song${items.length > 1 ? 's' : ''}`}</button>}
      {allDone && <button type="button" className="primary" onClick={() => nav('/')}>Go to library</button>}
      {msg && <p>{msg}</p>}
    </form>
  </>)
}
