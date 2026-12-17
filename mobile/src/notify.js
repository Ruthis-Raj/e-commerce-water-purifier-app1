import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
const E = process.env;

// Returns true only if EmailJS accepted the request (HTTP 200).
export async function sendEmail(to, subject, message) {
  if (!to || !E.EXPO_PUBLIC_EMAILJS_SERVICE_ID || !E.EXPO_PUBLIC_EMAILJS_TEMPLATE_ID || !E.EXPO_PUBLIC_EMAILJS_PUBLIC_KEY) return false;
  try {
    const r = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: E.EXPO_PUBLIC_EMAILJS_SERVICE_ID, template_id: E.EXPO_PUBLIC_EMAILJS_TEMPLATE_ID,
        user_id: E.EXPO_PUBLIC_EMAILJS_PUBLIC_KEY, template_params: { to_email: to, subject, message },
      }),
    });
    return r.ok;
  } catch { return false; }
}

// TextBee SMS (free tier, uses your own Android phone as the gateway). Phone must be +91XXXXXXXXXX style.
export async function sendSms(phone, text) {
  if (!phone || !E.EXPO_PUBLIC_TEXTBEE_API_KEY || !E.EXPO_PUBLIC_TEXTBEE_DEVICE_ID) return false;
  const to = phone.startsWith('+') ? phone : '+91' + phone.replace(/\D/g, '').slice(-10);
  try {
    const r = await fetch(`https://api.textbee.dev/api/v1/gateway/devices/${E.EXPO_PUBLIC_TEXTBEE_DEVICE_ID}/send-sms`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-api-key': E.EXPO_PUBLIC_TEXTBEE_API_KEY },
      body: JSON.stringify({ recipients: [to], message: text }),
    });
    return r.ok;
  } catch { return false; }
}

// In-app notification (Firestore) + optional email/SMS. Never throws.
export async function notify(uid, title, body, { email, phone } = {}) {
  try { await addDoc(collection(db, 'notifications'), { uid, title, body, read: false, createdAt: serverTimestamp() }); } catch {}
  if (email) sendEmail(email, title, body);
  if (phone) sendSms(phone, `${title}: ${body}`);
}
