import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))
const port = Number(process.env.PORT || 4173)
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' }
const json = (res, status, body) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)) }

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character])
}

async function handleContact(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' })
  const token = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1]
  if (!token) return json(res, 401, { error: 'Sign in with Google before sending a message.' })
  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY
  if (!supabaseUrl || !anonKey) return json(res, 503, { error: 'Account verification is not configured.' })
  const verification = await fetch(`${supabaseUrl}/auth/v1/user`, { headers: { apikey: anonKey, Authorization: `Bearer ${token}` } })
  if (!verification.ok) return json(res, 401, { error: 'Your Google session is invalid or expired. Please sign in again.' })
  const user = await verification.json()
  if (!user.email || user.is_anonymous) return json(res, 403, { error: 'A verified Google account is required.' })
  const recipient = process.env.CONTACT_TO_EMAIL || 'kavroagency21@gmail.com'

  let raw = ''
  for await (const chunk of req) {
    raw += chunk
    if (raw.length > 16000) return json(res, 413, { error: 'Message is too long.' })
  }
  let input
  try { input = JSON.parse(raw) } catch { return json(res, 400, { error: 'Invalid request.' }) }
  const name = typeof input.name === 'string' ? input.name.trim().slice(0, 120) : ''
  const message = typeof input.message === 'string' ? input.message.trim().slice(0, 10000) : ''
  if (!name || !message) return json(res, 400, { error: 'Please provide your name and message.' })

  let saveWarning = ''
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const saved = await fetch(`${supabaseUrl}/rest/v1/contact_submissions`, { method: 'POST', headers: { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ name, email: user.email, message }) })
    if (!saved.ok) saveWarning = 'Message email was sent, but the admin inbox copy could not be saved.'
  }
  if (!process.env.RESEND_API_KEY) return json(res, 503, { error: 'Email delivery is not configured.' })
  const safeName = escapeHtml(name)
  const safeEmail = escapeHtml(user.email)
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, '<br>')
  const sent = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: process.env.RESEND_FROM || 'Kavro Agency <onboarding@resend.dev>', to: [recipient], reply_to: user.email, subject: `New Kavro inquiry from ${name}`, html: `<h2>New project inquiry</h2><p><strong>Name:</strong> ${safeName}</p><p><strong>Google account:</strong> ${safeEmail}</p><p><strong>Message:</strong></p><p>${safeMessage}</p>` }) })
  if (!sent.ok) { const deliveryError = await sent.json().catch(() => ({})); return json(res, 502, { error: `Email delivery failed: ${deliveryError.message || deliveryError.name || 'Resend rejected the request.'}` }) }
  return json(res, 200, { ok: true, warning: saveWarning })
}

createServer(async (req, res) => {
  if (req.url === '/api/contact') {
    try { await handleContact(req, res) } catch { if (!res.headersSent) json(res, 500, { error: 'Unable to send your message.' }) }
    return
  }
  const relative = req.url === '/' || req.url === '/admin' ? 'index.html' : decodeURIComponent(req.url.split('?')[0].slice(1))
  const requested = normalize(join(root, 'dist', relative))
  const distRoot = join(root, 'dist')
  if (!requested.startsWith(distRoot)) { res.writeHead(403); res.end('Forbidden'); return }
  try {
    const file = await readFile(requested)
    res.writeHead(200, { 'Content-Type': mime[extname(requested)] || 'application/octet-stream' })
    res.end(file)
  } catch {
    const file = await readFile(join(distRoot, 'index.html'))
    res.writeHead(200, { 'Content-Type': 'text/html' })
    res.end(file)
  }
}).listen(port, () => console.log(`Kavro server running at http://localhost:${port}`))
