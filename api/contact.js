export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { name, email, message } = req.body || {}
  if (!name || !email || !message || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Please complete all fields.' })
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const saved = await fetch(`${process.env.SUPABASE_URL}/rest/v1/contact_submissions`, { method: 'POST', headers: { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ name, email, message }) })
    if (!saved.ok) return res.status(502).json({ error: 'Could not save the inquiry.' })
  }
  if (!process.env.RESEND_API_KEY) return res.status(500).json({ error: 'Email service is not configured.' })
  const response = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: process.env.RESEND_FROM || 'Kavro Agency <onboarding@resend.dev>', to: ['kavroagency21@gmail.com'], reply_to: email, subject: `New Kavro inquiry from ${name}`, html: `<h2>New project inquiry</h2><p><strong>Name:</strong> ${name}</p><p><strong>Email:</strong> ${email}</p><p><strong>Message:</strong></p><p>${message.replaceAll('\n', '<br>')}</p>` }) })
  if (!response.ok) return res.status(502).json({ error: 'Email provider rejected the message.' })
  return res.status(200).json({ ok: true })
}
