import { useEffect, useState } from 'react'
import { supabase, supabaseConfigured } from './lib/supabase'

export function GoogleMark({ className = '' }) {
  return <svg className={`google-icon ${className}`.trim()} viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8l6.8-5.3Z"/><path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8A19.4 19.4 0 0 0 24 4 20 20 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12Z"/></svg>
}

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
    const intent = sessionStorage.getItem('kavro-auth-intent') || (window.location.pathname === '/admin' ? 'admin' : 'account')
    const callbackUrl = intent === 'admin' ? new URL('/admin', window.location.origin) : new URL(`/?auth=${intent === 'contact' ? 'contact' : 'account'}`, window.location.origin)
    const { error: authError } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: callbackUrl.toString() } })
    if (authError) setError(authError.message)
    setLoading(false)
  }

  return <div className="auth-overlay"><div className="auth-card"><button className="auth-close" onClick={closeOverlay} aria-label="Close">×</button><p className="section-kicker">Kavro access</p><h2>Enter the<br /><em>studio.</em></h2><p>Sign in with Google to access your Kavro account. New users are registered automatically.</p><button className="google-button" onClick={signIn} disabled={loading}><GoogleMark />{loading ? 'Connecting…' : 'Continue with Google'} <span>↗</span></button>{error && <p className="auth-error">{error}</p>}<span className="auth-note">Secure access powered by Supabase Auth</span></div></div>
}

const emptyModelForm = { full_name: '', age: '21', gender: 'Female', height: '', bust_chest: '', waist: '', hips: '', shoe_size: '', hair_color: '', eye_color: '', location: '', languages: 'English', categories: 'Fashion, Commercial', experience: 'Beginner', photo_url: '', display_order: '0', is_active: true }

function ModelManager() {
  const [rows, setRows] = useState([])
  const [form, setForm] = useState(emptyModelForm)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  async function apiRequest(options = {}) {
    const { data } = await supabase.auth.getSession()
    const response = await fetch(`/api/models${options.id ? `?id=${encodeURIComponent(options.id)}` : ''}`, { method: options.method || 'GET', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token || ''}` }, body: options.body ? JSON.stringify(options.body) : undefined })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(result.error || 'Model manager request failed.')
    return result
  }
  async function loadModels() {
    try { setRows(await apiRequest()) } catch (loadError) { setError(loadError.message) }
  }
  useEffect(() => { loadModels() }, [])
  function updateField(event) { const { name, value, type, checked } = event.target; setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value })) }
  function editModel(model) { setEditingId(model.id); setForm({ ...emptyModelForm, ...model, age: String(model.age || 21), display_order: String(model.display_order || 0), is_active: model.is_active !== false }); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  function resetForm() { setEditingId(null); setForm(emptyModelForm); setError('') }
  async function saveModel(event) {
    event.preventDefault(); setSaving(true); setError('')
    const payload = { ...form, age: Number(form.age) || 21, display_order: Number(form.display_order) || 0 }
    try { await apiRequest({ method: editingId ? 'PATCH' : 'POST', id: editingId, body: payload }); resetForm(); await loadModels() } catch (saveError) { setError(saveError.message) }
    setSaving(false)
  }
  async function removeModel(id) { if (!window.confirm('Remove this model from the roster?')) return; try { await apiRequest({ method: 'DELETE', id }); await loadModels() } catch (removeError) { setError(removeError.message) } }
  const fields = [['full_name', 'Full name'], ['age', 'Age'], ['height', 'Height'], ['bust_chest', 'Bust / Chest'], ['waist', 'Waist'], ['hips', 'Hips'], ['shoe_size', 'Shoe size'], ['hair_color', 'Hair color'], ['eye_color', 'Eye color'], ['location', 'Location'], ['languages', 'Languages'], ['categories', 'Modeling categories'], ['experience', 'Experience'], ['photo_url', 'Photo URL'], ['display_order', 'Display order']]
  return <section className="admin-model-manager"><div className="admin-section-head"><div><p className="section-kicker">Kavro / Roster manager</p><h3>{editingId ? 'Edit model.' : 'Add a model.'}</h3></div><span>{rows.length} profiles</span></div><form className="model-admin-form" onSubmit={saveModel}>{fields.map(([name, label]) => <label key={name}>{label}<input name={name} value={form[name]} onChange={updateField} required={['full_name', 'age', 'height', 'location'].includes(name)} /></label>)}<label>Gender<select name="gender" value={form.gender} onChange={updateField}><option>Female</option><option>Male</option><option>Other</option></select></label><label>Active<select name="is_active" value={String(form.is_active)} onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.value === 'true' }))}><option value="true">Visible on site</option><option value="false">Hidden</option></select></label><div className="model-admin-actions"><button className="button button-light" type="submit" disabled={saving}>{saving ? 'Saving...' : editingId ? 'Save changes' : 'Add model'}</button>{editingId && <button className="admin-secondary-button" type="button" onClick={resetForm}>Cancel</button>}</div></form>{error && <p className="auth-error">{error}</p>}<div className="admin-model-list">{rows.length === 0 ? <div className="admin-empty"><span>NO MODELS YET</span><p>Add the first profile above.</p></div> : rows.map((model) => <article className="admin-model-row" key={model.id}><div><span className="admin-date">{model.gender} / {model.age} / {model.is_active ? 'Visible' : 'Hidden'}</span><h4>{model.full_name}</h4><p>{model.categories} · {model.location}</p></div><div><button className="admin-secondary-button" type="button" onClick={() => editModel(model)}>Edit</button><button className="admin-delete-button" type="button" onClick={() => removeModel(model.id)}>Delete</button></div></article>)}</div></section>
}

function useAdminAccess() {
  const [allowed, setAllowed] = useState(false)
  useEffect(() => {
    let active = true
    async function check() {
      if (!supabaseConfigured) return
      const { data } = await supabase.auth.getSession()
      if (!data.session) return
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.session.user.id).single()
      if (active) setAllowed(profile?.role === 'admin' || data.session.user.email?.toLowerCase() === 'kavroagency21@gmail.com')
    }
    check()
    return () => { active = false }
  }, [])
  return allowed
}

export function AdminModelsLauncher() {
  const allowed = useAdminAccess()
  if (!allowed) return null
  return <a className="admin-model-launcher" href="#admin-models">Manage models <span>↗</span></a>
}

export function AdminModelsOverlay() {
  const allowed = useAdminAccess()
  if (!allowed) return <GoogleAuth />
  return <div className="admin-overlay"><div className="admin-model-shell"><div className="admin-model-shell-head"><div><p className="section-kicker">Kavro / Admin</p><h2>Model <em>manager.</em></h2></div><a className="auth-close" href="#admin" aria-label="Back to inbox">×</a></div><ModelManager /></div></div>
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
      if (profile?.role === 'admin' || data.session.user.email?.toLowerCase() === 'kavroagency21@gmail.com') {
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

export function AccountOverlay() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!supabaseConfigured) { setLoading(false); return undefined }
    let active = true
    supabase.auth.getSession().then(({ data }) => { if (active) { setSession(data.session); setLoading(false) } })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => { active = false; listener.subscription.unsubscribe() }
  }, [])
  async function signOut() { await supabase?.auth.signOut(); closeOverlay() }
  if (loading) return <div className="auth-overlay"><div className="auth-card auth-loading"><span className="loading-line" /><span className="loading-line short" /></div></div>
  if (!session) return <GoogleAuth />
  return <div className="auth-overlay"><div className="auth-card"><button className="auth-close" onClick={closeOverlay} aria-label="Close">×</button><p className="section-kicker">Kavro account</p><h2>You&apos;re<br /><em>signed in.</em></h2><p>Messages you send through Kavro will use this Google account for replies.</p><div className="signed-in-line"><span className="signed-dot" />{session.user.email}</div><button className="google-button" onClick={signOut}>Sign out</button></div></div>
}
