// Vercel serverless function: creates a Razorpay order (test mode keys). Secret never leaves the server.
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { RAZORPAY_KEY_ID: id, RAZORPAY_KEY_SECRET: secret, FIREBASE_API_KEY: apiKey } = process.env;
  if (!id || !secret || !apiKey) return res.status(500).json({ error: 'Server env vars missing (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, FIREBASE_API_KEY)' });
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const who = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: token }) });
  if (!who.ok) return res.status(401).json({ error: 'Invalid login token' });
  const amount = Math.round(Number(req.body?.amount) * 100);
  if (!Number.isFinite(amount) || amount < 100) return res.status(400).json({ error: 'Invalid amount' });
  const r = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64') },
    body: JSON.stringify({ amount, currency: 'INR', receipt: 'rcpt_' + Date.now() }),
  });
  const j = await r.json();
  if (!r.ok) return res.status(502).json({ error: j.error?.description || 'Razorpay error' });
  return res.status(200).json({ orderId: j.id, amount: j.amount, keyId: id });
}
