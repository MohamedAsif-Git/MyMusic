import { useState } from 'react'
import { supabase } from '../lib/supabase'
export default function Login() {
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithPassword({ email, password: pw })
    if (error) setErr(error.message)
  }
  return (
    <div className="login"><form onSubmit={submit}>
      <h1>Muse</h1><p>Your music, your library. No ads.</p>
      <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
      <input type="password" placeholder="Password" value={pw} onChange={e => setPw(e.target.value)} required />
      {err && <p className="err">{err}</p>}
      <button className="primary">Sign in</button>
    </form></div>
  )
}
