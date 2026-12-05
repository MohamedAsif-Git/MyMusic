import { NavLink } from 'react-router-dom'
import { supabase } from '../lib/supabase'
export default function Sidebar() {
  const l = ({ isActive }) => (isActive ? 'active' : '')
  return (
    <nav className="side">
      <h1>Muse</h1>
      <NavLink to="/" end replace className={l}>Library</NavLink>
      <NavLink to="/playlists" replace className={l}>Moods</NavLink>
      <NavLink to="/upload" replace className={l}>Upload</NavLink>
      <button className="out" onClick={() => supabase.auth.signOut()}>Sign out</button>
    </nav>
  )
}