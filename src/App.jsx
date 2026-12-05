import { useEffect, useState } from 'react'
import { HashRouter, Routes, Route } from 'react-router-dom'
import { supabase } from './lib/supabase'
import { PlayerProvider } from './context/PlayerContext'
import Sidebar from './components/Sidebar'
import PlayerBar from './components/PlayerBar'
import Login from './pages/Login'
import Library from './pages/Library'
import Upload from './pages/Upload'
import { Playlists, PlaylistDetail } from './pages/Playlists'
export default function App() {
  const [session, setSession] = useState(undefined)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])
  if (session === undefined) return null
  if (!session) return <Login />
  return (
    <PlayerProvider><HashRouter>
      <div className="shell"><Sidebar />
        <main><Routes>
          <Route path="/" element={<Library />} /><Route path="/upload" element={<Upload />} />
          <Route path="/playlists" element={<Playlists />} /><Route path="/playlists/:id" element={<PlaylistDetail />} />
        </Routes></main>
        <PlayerBar /></div>
    </HashRouter></PlayerProvider>
  )
}
