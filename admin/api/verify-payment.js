import crypto from 'node:crypto';
// Verifies Razorpay's HMAC signature: HMAC_SHA256(order_id|payment_id, key_secret) === signature
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const secret = process.env.RAZORPAY_KEY_SECRET;
  const { orderId, paymentId, signature } = req.body || {};
  if (!secret) return res.status(500).json({ error: 'RAZORPAY_KEY_SECRET missing' });
  if (!orderId || !paymentId || !signature) return res.status(400).json({ verified: false });
  const expected = crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
  const a = Buffer.from(expected), b = Buffer.from(String(signature));
  const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
  return res.status(ok ? 200 : 400).json({ verified: ok });
}
