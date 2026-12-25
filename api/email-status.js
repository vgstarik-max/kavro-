function json(res, status, body) {
  return res.status(status).json(body)
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed.' })
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.RESEND_FROM || 'Kavro Agency <onboarding@resend.dev>'
  const fromDomain = from.match(/@([^>\s]+)>?/)?.[1]?.toLowerCase() || ''
  if (!apiKey) return json(res, 503, { ok: false, reason: 'RESEND_API_KEY is missing in this deployment.', fromDomain })
  const response = await fetch('https://api.resend.com/domains', { headers: { Authorization: `Bearer ${apiKey}` } })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) return json(res, 502, { ok: false, reason: payload.message || 'Resend rejected RESEND_API_KEY.', fromDomain })
  const domain = (payload.data || []).find((item) => item.name?.toLowerCase() === fromDomain)
  return json(res, 200, { ok: true, keyValid: true, fromDomain, senderMode: fromDomain === 'resend.dev' ? 'testing sender' : 'custom domain', domainStatus: domain?.status || (fromDomain === 'resend.dev' ? 'testing' : 'not found'), recipient: process.env.CONTACT_TO_EMAIL || 'kavroagency21@gmail.com' })
}
