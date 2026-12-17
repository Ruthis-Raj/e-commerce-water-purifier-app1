import { useEffect, useState } from 'react';
import { addDoc, collection, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

export function useCollection(name) {
  const [data, setData] = useState([]), [loading, setLoading] = useState(true), [error, setError] = useState('');
  useEffect(() => onSnapshot(collection(db, name),
    (s) => { setData(s.docs.map((d) => ({ id: d.id, ...d.data() }))); setLoading(false); },
    (e) => { setError(e.message); setLoading(false); }), [name]);
  return { data, loading, error };
}
export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
export const shortId = (id) => '#' + String(id).slice(0, 6).toUpperCase();
export const fmt = (ts) => (ts?.toDate ? ts.toDate().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—');
export const ts = (o) => o.createdAt?.seconds || 0;

// In-app notification (read by the mobile app) + optional EmailJS email.
export async function notifyUser(user, title, body) {
  try { await addDoc(collection(db, 'notifications'), { uid: user.id || user.uid, title, body, read: false, createdAt: serverTimestamp() }); } catch (e) { console.warn(e); }
  const E = import.meta.env;
  if (user.email && E.VITE_EMAILJS_SERVICE_ID && E.VITE_EMAILJS_TEMPLATE_ID && E.VITE_EMAILJS_PUBLIC_KEY) {
    fetch('https://api.emailjs.com/api/v1.0/email/send', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service_id: E.VITE_EMAILJS_SERVICE_ID, template_id: E.VITE_EMAILJS_TEMPLATE_ID, user_id: E.VITE_EMAILJS_PUBLIC_KEY, template_params: { to_email: user.email, subject: title, message: body } }) }).catch(() => {});
  }
}
export const Badge = ({ v }) => {
  const m = { placed: 'bg-amber-100 text-amber-700', confirmed: 'bg-blue-100 text-blue-700', shipped: 'bg-purple-100 text-purple-700', delivered: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700', requested: 'bg-amber-100 text-amber-700', scheduled: 'bg-blue-100 text-blue-700', completed: 'bg-green-100 text-green-700', pending: 'bg-amber-100 text-amber-700', approved: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-700', paid: 'bg-green-100 text-green-700' };
  return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${m[v] || 'bg-slate-100 text-slate-600'}`}>{v || '—'}</span>;
};
export const Card = ({ children, className = '' }) => <div className={`bg-white rounded-xl border border-slate-200 shadow-sm ${className}`}>{children}</div>;
export const Loading = ({ error }) => <p className={`p-6 ${error ? 'text-red-600' : 'text-slate-500'}`}>{error ? `Error: ${error}` : 'Loading…'}</p>;
