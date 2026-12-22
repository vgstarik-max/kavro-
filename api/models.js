const ADMIN_EMAIL = 'kavroagency21@gmail.com'

function json(res, status, body) {
  return res.status(status).json(body)
}

async function getAdminUser(req) {
  const token = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1]
  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY
  if (!token || !supabaseUrl || !anonKey) return null
  const response = await fetch(`${supabaseUrl}/auth/v1/user`, { headers: { apikey: anonKey, Authorization: `Bearer ${token}` } })
  if (!response.ok) return null
  const user = await response.json()
  if (user.email?.toLowerCase() === ADMIN_EMAIL) return user
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return null
  const profileResponse = await fetch(`${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=role`, { headers: { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}` } })
  const profiles = await profileResponse.json().catch(() => [])
  return profiles[0]?.role === 'admin' ? user : null
}

function serviceConfig() {
  return { url: process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL, key: process.env.SUPABASE_SERVICE_ROLE_KEY }
}

function cleanModel(body) {
  const fields = ['full_name', 'gender', 'height', 'bust_chest', 'waist', 'hips', 'shoe_size', 'hair_color', 'eye_color', 'location', 'languages', 'categories', 'experience', 'photo_url']
  const model = Object.fromEntries(fields.map((field) => [field, typeof body?.[field] === 'string' ? body[field].trim().slice(0, 500) : '']))
  model.age = Math.max(14, Math.min(100, Number(body?.age) || 21))
  model.display_order = Number(body?.display_order) || 0
  model.is_active = body?.is_active !== false
  return model
}

export default async function handler(req, res) {
  const user = await getAdminUser(req)
  if (!user) return json(res, 403, { error: 'Admin access requires a valid Google session for kavroagency21@gmail.com and the server-side Supabase variables.' })
  const { url, key } = serviceConfig()
  if (!url || !key) return json(res, 503, { error: 'Server Supabase service-role configuration is missing.' })
  const id = req.query?.id
  const base = `${url}/rest/v1/models`
  const headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }

  if (req.method === 'GET') {
    const response = await fetch(`${base}?select=*&order=display_order.asc,created_at.desc`, { headers })
    const data = await response.json().catch(() => [])
    return json(res, response.ok ? 200 : 502, response.ok ? data : { error: 'Could not load models.' })
  }
  if (req.method === 'POST') {
    const response = await fetch(base, { method: 'POST', headers: { ...headers, Prefer: 'return=representation' }, body: JSON.stringify(cleanModel(req.body)) })
    const data = await response.json().catch(() => ({}))
    return json(res, response.ok ? 201 : 502, response.ok ? data : { error: data.message || 'Could not create model.' })
  }
  if (!id) return json(res, 400, { error: 'Model id is required.' })
  if (req.method === 'PATCH') {
    const response = await fetch(`${base}?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', headers: { ...headers, Prefer: 'return=representation' }, body: JSON.stringify(cleanModel(req.body)) })
    const data = await response.json().catch(() => ({}))
    return json(res, response.ok ? 200 : 502, response.ok ? data : { error: data.message || 'Could not update model.' })
  }
  if (req.method === 'DELETE') {
    const response = await fetch(`${base}?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE', headers })
    return json(res, response.ok ? 200 : 502, response.ok ? { ok: true } : { error: 'Could not delete model.' })
  }
  return json(res, 405, { error: 'Method not allowed.' })
}
