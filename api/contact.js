function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character])
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' })

  const token = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1]
  if (!token) return res.status(401).json({ error: 'Sign in with Google before sending a message.' })

  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY
  if (!supabaseUrl || !supabaseAnonKey) return res.status(503).json({ error: 'Account verification is not configured.' })

  const verified = await fetch(`${supabaseUrl}/auth/v1/user`, { headers: { apikey: supabaseAnonKey, Authorization: `Bearer ${token}` } })
  if (!verified.ok) return res.status(401).json({ error: 'Your Google session is invalid or expired. Please sign in again.' })
  const user = await verified.json()
  const email = user.email
  const recipient = process.env.CONTACT_TO_EMAIL || 'kavroagency21@gmail.com'
  if (!email || user.is_anonymous) return res.status(403).json({ error: 'A verified Google account is required.' })

  const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 120) : ''
  const message = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 10000) : ''
  if (!name || !message) return res.status(400).json({ error: 'Please provide your name and message.' })

  let saveWarning = ''
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const saved = await fetch(`${supabaseUrl}/rest/v1/contact_submissions`, { method: 'POST', headers: { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ name, email, message }) })
    if (!saved.ok) saveWarning = 'Message email was sent, but the admin inbox copy could not be saved.'
  }

  if (!process.env.RESEND_API_KEY) return res.status(503).json({ error: 'Email delivery is not configured.' })
  const safeName = escapeHtml(name)
  const safeEmail = escapeHtml(email)
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, '<br>')
  const delivered = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: process.env.RESEND_FROM || 'Kavro Agency <onboarding@resend.dev>', to: [recipient], reply_to: email, subject: `New Kavro inquiry from ${name}`, html: `<h2>New project inquiry</h2><p><strong>Name:</strong> ${safeName}</p><p><strong>Google account:</strong> ${safeEmail}</p><p><strong>Message:</strong></p><p>${safeMessage}</p>` }) })
  if (!delivered.ok) { const deliveryError = await delivered.json().catch(() => ({})); return res.status(502).json({ error: `Email delivery failed: ${deliveryError.message || deliveryError.name || 'Resend rejected the request.'}` }) }
  return res.status(200).json({ ok: true, warning: saveWarning })
}
