import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
const Ctx = createContext(null)
export const usePlayer = () => useContext(Ctx)

export function PlayerProvider({ children }) {
  const audio = useRef(new Audio())
  const [queue, setQueue] = useState([])
  const [index, setIndex] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState({ cur: 0, dur: 0 })
  const [volume, setVolume] = useState(0.8)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState('off') // off | all | one
  const song = queue[index]

  const load = useCallback(async (s) => {
    const { data, error } = await supabase.storage.from('songs').createSignedUrl(s.file_path, 3600)
    if (error) return alert('Could not load song: ' + error.message)
    audio.current.src = data.signedUrl
    audio.current.play().catch(() => {})
  }, [])

  const play = (list, i) => { setQueue(list); setIndex(i); load(list[i]) }
  const go = useCallback((i) => { setIndex(i); load(queue[i]) }, [queue, load])

  const next = useCallback(() => {
    if (!queue.length) return
    if (shuffle) return go(Math.floor(Math.random() * queue.length))
    if (index + 1 < queue.length) return go(index + 1)
    if (repeat === 'all') go(0); else setPlaying(false)
  }, [queue, index, shuffle, repeat, go])

  const prev = useCallback(() => {
    if (audio.current.currentTime > 3 || index <= 0) audio.current.currentTime = 0
    else go(index - 1)
  }, [index, go])

  const toggle = () => { const a = audio.current; if (!a.src) return; a.paused ? a.play() : a.pause() }
  const seek = (t) => { audio.current.currentTime = t }

  useEffect(() => {
    const a = audio.current
    const on = {
      play: () => setPlaying(true), pause: () => setPlaying(false),
      timeupdate: () => setTime({ cur: a.currentTime, dur: a.duration || 0 }),
      ended: () => (repeat === 'one' ? (a.currentTime = 0, a.play()) : next()),
    }
    Object.entries(on).forEach(([e, f]) => a.addEventListener(e, f))
    return () => Object.entries(on).forEach(([e, f]) => a.removeEventListener(e, f))
  }, [next, repeat])

  useEffect(() => { audio.current.volume = volume }, [volume])

  useEffect(() => { // lock-screen / media key controls
    if (!('mediaSession' in navigator) || !song) return
    navigator.mediaSession.metadata = new MediaMetadata({ title: song.title, artist: song.artist || '', album: song.album || '' })
    navigator.mediaSession.setActionHandler('play', toggle)
    navigator.mediaSession.setActionHandler('pause', toggle)
    navigator.mediaSession.setActionHandler('nexttrack', next)
    navigator.mediaSession.setActionHandler('previoustrack', prev)
  })

  return <Ctx.Provider value={{ song, queue, playing, time, volume, shuffle, repeat,
    play, next, prev, toggle, seek, setVolume, setShuffle,
    cycleRepeat: () => setRepeat(r => ({ off: 'all', all: 'one', one: 'off' }[r])) }}>{children}</Ctx.Provider>
}
