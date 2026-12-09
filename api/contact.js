const limits = { firstName: 100, lastName: 100, email: 254, phone: 40, message: 1500 };

export default async function contact(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const { RESEND_API_KEY, CONTACT_FROM_EMAIL } = process.env;
  const ready = Boolean(RESEND_API_KEY && CONTACT_FROM_EMAIL);
  if (req.method === 'GET') return res.json({ ready });
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  if (!ready) return res.status(503).json({ error: 'Email delivery is unavailable.' });
  if (!req.headers['content-type']?.startsWith('application/json')) return res.status(415).json({ error: 'Expected JSON.' });
  const body = req.body;
  const key = req.headers['idempotency-key'];
  if (!body || typeof body !== 'object' || typeof key !== 'string' || !/^[a-f0-9-]{36}$/i.test(key) || body.website) {
    return res.status(400).json({ error: 'Invalid submission.' });
  }
  const fields = {};
  for (const [field, limit] of Object.entries(limits)) {
    const value = body[field];
    if (typeof value !== 'string' || value.length > limit || (field !== 'phone' && !value.trim())) {
      return res.status(400).json({ error: 'Check the form fields and try again.' });
    }
    fields[field] = value.trim();
  }
  if (!/^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(fields.email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `contact/${key}` },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: ['hawaii@geolabs.net'],
        reply_to: fields.email,
        subject: 'Geolabs website inquiry',
        text: `${fields.message}\n\n${fields.firstName} ${fields.lastName}\nEmail: ${fields.email}\nPhone: ${fields.phone || 'Not provided'}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok && (await response.json()).id) return res.json({ accepted: true });
    console.error('Contact email provider rejected request', response.status);
  } catch {
    console.error('Contact email provider unavailable');
  }
  return res.status(502).json({ error: 'We couldn’t confirm your submission. Try again or email hawaii@geolabs.net.' });
}
