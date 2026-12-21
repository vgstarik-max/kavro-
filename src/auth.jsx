import { useEffect, useState } from 'react'
import { supabase, supabaseConfigured } from './lib/supabase'

function closeOverlay() {
  window.location.hash = ''
}

export function GoogleAuth() {
  const queryParams = new URLSearchParams(window.location.search)
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  const oauthError = queryParams.get('error_description') || queryParams.get('error') || hashParams.get('error_description') || hashParams.get('error') || ''
  const [error, setError] = useState(oauthError)
  const [loading, setLoading] = useState(false)

  async function signIn() {
    if (!supabaseConfigured) {
      setError('Google login is not configured yet. Add the Supabase keys to the deployment environment.')
      return
    }
    setLoading(true)
    setError('')
    const callbackUrl = new URL('/admin', window.location.origin)
    const { error: authError } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: callbackUrl.toString() } })
    if (authError) setError(authError.message)
    setLoading(false)
  }

  return <div className="auth-overlay"><div className="auth-card"><button className="auth-close" onClick={closeOverlay} aria-label="Close">×</button><p className="section-kicker">Kavro access</p><h2>Enter the<br /><em>studio.</em></h2><p>Sign in with Google to access your Kavro account. New users are registered automatically.</p><button className="google-button" onClick={signIn} disabled={loading}><span className="google-mark">G</span>{loading ? 'Connecting…' : 'Continue with Google'} <span>↗</span></button>{error && <p className="auth-error">{error}</p>}<span className="auth-note">Secure access powered by Supabase Auth</span></div></div>
}

export function AdminOverlay() {
  const [session, setSession] = useState(null)
  const [role, setRole] = useState(null)
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!supabaseConfigured) { setLoading(false); return undefined }
    let active = true
    async function load() {
      const { data } = await supabase.auth.getSession()
      if (!active) return
      if (!data.session) { setLoading(false); return }
      setSession(data.session)
      const { data: profile, error: profileError } = await supabase.from('profiles').select('role').eq('id', data.session.user.id).single()
      if (profileError) setError(profileError.message)
      if (profile?.role === 'admin') {
        setRole('admin')
        const { data: rows, error: rowsError } = await supabase.from('contact_submissions').select('*').order('created_at', { ascending: false })
        if (rowsError) setError(rowsError.message)
        setSubmissions(rows || [])
      } else setRole('member')
      setLoading(false)
    }
    load()
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => { if (nextSession) load() })
    return () => { active = false; listener.subscription.unsubscribe() }
  }, [])

  async function signOut() { await supabase?.auth.signOut(); closeOverlay() }
  async function updateStatus(id, status) { const { error: updateError } = await supabase.from('contact_submissions').update({ status }).eq('id', id); if (updateError) setError(updateError.message); else setSubmissions((rows) => rows.map((row) => row.id === id ? { ...row, status } : row)) }

  if (!supabaseConfigured) return <div className="auth-overlay"><div className="auth-card"><button className="auth-close" onClick={closeOverlay} aria-label="Close">×</button><p className="section-kicker">Admin setup</p><h2>Connect the<br /><em>backend.</em></h2><p>Add the Supabase and Resend environment variables from `.env.example`, then run the SQL schema. The protected admin panel will activate automatically.</p><span className="auth-note">No credentials are bundled into the frontend.</span></div></div>
  if (loading) return <div className="auth-overlay"><div className="auth-card auth-loading"><span className="loading-line" /><span className="loading-line short" /><span className="loading-line" /></div></div>
  if (!session) return <GoogleAuth />
  if (role !== 'admin') return <div className="auth-overlay"><div className="auth-card"><button className="auth-close" onClick={closeOverlay} aria-label="Close">×</button><p className="section-kicker">Member account</p><h2>Thanks for<br /><em>joining.</em></h2><p>Your Google account is registered, but this area is reserved for the Kavro admin account.</p><button className="google-button" onClick={signOut}>Sign out <span>↗</span></button></div></div>
  return <div className="admin-overlay"><div className="admin-shell"><div className="admin-head"><div><p className="section-kicker">Kavro / Admin</p><h2>Inbox <em>overview.</em></h2></div><div className="admin-actions"><span>{session.user.email}</span><button onClick={signOut}>Sign out</button><button className="auth-close" onClick={closeOverlay} aria-label="Close">×</button></div></div>{error && <p className="auth-error">{error}</p>}<div className="admin-stats"><div><span>Total inquiries</span><strong>{submissions.length}</strong></div><div><span>New</span><strong>{submissions.filter((item) => item.status === 'new').length}</strong></div><div><span>In progress</span><strong>{submissions.filter((item) => item.status === 'in_progress').length}</strong></div></div><div className="admin-list">{submissions.length === 0 ? <div className="admin-empty"><span>NO INQUIRIES YET</span><p>New contact requests will appear here.</p></div> : submissions.map((item) => <article className="admin-row" key={item.id}><div><span className="admin-date">{new Date(item.created_at).toLocaleString()}</span><h3>{item.name}</h3><a href={`mailto:${item.email}`}>{item.email}</a><p>{item.message}</p></div><select value={item.status} onChange={(event) => updateStatus(item.id, event.target.value)}><option value="new">New</option><option value="in_progress">In progress</option><option value="closed">Closed</option></select></article>)}</div></div></div>
}
