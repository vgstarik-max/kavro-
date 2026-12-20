import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))
const port = Number(process.env.PORT || 4173)
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' }

async function sendMail(data) {
  if (!process.env.RESEND_API_KEY) return false
  const response = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: process.env.RESEND_FROM || 'Kavra Agency <onboarding@resend.dev>', to: ['kavroagency21@gmail.com'], reply_to: data.email, subject: `New Kavra inquiry from ${data.name}`, html: `<h2>New project inquiry</h2><p><strong>Name:</strong> ${data.name}</p><p><strong>Email:</strong> ${data.email}</p><p><strong>Message:</strong></p><p>${data.message.replaceAll('\n', '<br>')}</p>` }) })
  return response.ok
}

createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/api/contact') {
    let body = ''; req.on('data', (chunk) => { body += chunk }); req.on('end', async () => { try { const data = JSON.parse(body); if (!data.name || !data.email || !data.message || !/^\S+@\S+\.\S+$/.test(data.email)) { res.writeHead(400, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ error: 'Invalid form' })) } const sent = await sendMail(data); if (!process.env.RESEND_API_KEY) console.log('[Kavra] Contact received (set RESEND_API_KEY to deliver):', data); res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ ok: true, delivered: sent })) } catch { res.writeHead(500, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ error: 'Unable to send' })) } }); return
  }
  const requested = normalize(join(root, req.url === '/' ? 'dist/index.html' : `dist${req.url}`)); const fallback = join(root, 'dist/index.html')
  try { const file = await readFile(requested); res.writeHead(200, { 'Content-Type': mime[extname(requested)] || 'application/octet-stream' }); res.end(file) } catch { try { const file = await readFile(fallback); res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(file) } catch { res.writeHead(404); res.end('Build the app first with npm run build') } }
}).listen(port, () => console.log(`Kavra server running at http://localhost:${port}`))
