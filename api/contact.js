const limits = { firstName: 100, lastName: 100, email: 254, phone: 40, message: 1500 };

async function sendWithMicrosoft({ tenant, client, secret, sender }, email, text) {
  const tokenResponse = await fetch(
    `https://login.microsoftonline.com/${encodeURIComponent(tenant)}/oauth2/v2.0/token`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: client,
        client_secret: secret,
        scope: 'https://graph.microsoft.com/.default',
        grant_type: 'client_credentials',
      }),
      signal: AbortSignal.timeout(3500),
    },
  );
  if (!tokenResponse.ok) throw new Error('Microsoft authentication failed');
  const { access_token: token } = await tokenResponse.json();
  if (!token) throw new Error('Microsoft did not return an access token');

  const response = await fetch(
    `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(sender)}/sendMail`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: {
          subject: 'Geolabs website inquiry',
          body: { contentType: 'Text', content: text },
          toRecipients: [{ emailAddress: { address: 'hawaii@geolabs.net' } }],
          replyTo: [{ emailAddress: { address: email } }],
        },
      }),
      signal: AbortSignal.timeout(7000),
    },
  );
  return response.status === 202;
}

export default async function contact(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const { RESEND_API_KEY, CONTACT_FROM_EMAIL } = process.env;
  const microsoft = {
    tenant: process.env.MS_TENANT_ID,
    client: process.env.MS_CLIENT_ID,
    secret: process.env.MS_CLIENT_SECRET,
    sender: process.env.MS_SENDER_EMAIL,
  };
  const useMicrosoft = Object.values(microsoft).every(Boolean);
  const ready = useMicrosoft || Boolean(RESEND_API_KEY && CONTACT_FROM_EMAIL);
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
  const text = `${fields.message}\n\n${fields.firstName} ${fields.lastName}\nEmail: ${fields.email}\nPhone: ${fields.phone || 'Not provided'}`;
  try {
    if (useMicrosoft) {
      if (await sendWithMicrosoft(microsoft, fields.email, text)) return res.json({ accepted: true });
      return res.status(502).json({ error: 'Microsoft 365 could not confirm your submission.' });
    }
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `contact/${key}` },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: ['hawaii@geolabs.net'],
        reply_to: fields.email,
        subject: 'Geolabs website inquiry',
        text,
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
