import React from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useCollection, Card, Loading, fmt, ts, notifyUser } from '../lib/util.jsx';

export default function Services() {
  const { data, loading, error } = useCollection('serviceBookings');
  if (loading || error) return <Loading error={error} />;
  const rows = [...data].sort((a, b) => ts(b) - ts(a));
  const set = async (b, status) => { await updateDoc(doc(db, 'serviceBookings', b.id), { status }); notifyUser({ id: b.uid }, 'Service update', `Your ${b.type} request for ${b.product} is now ${status}.`); };
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-extrabold text-[#0A1F44]">Service bookings ({rows.length})</h2>
      <Card className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-slate-500 bg-slate-50"><tr><th className="p-3">Customer</th><th>Type</th><th>Product</th><th>Preferred date</th><th>Issue</th><th>Status</th><th>Requested</th></tr></thead>
        <tbody>{rows.map((b) => <tr key={b.id} className="border-t align-top"><td className="p-3">{b.userName}<div className="text-xs text-slate-400">{b.userPhone}</div></td><td>{b.type}</td><td>{b.product}</td><td>{b.preferredDate}</td><td className="max-w-xs">{b.issue}</td>
          <td><select value={b.status} onChange={(e) => set(b, e.target.value)} className="border rounded px-2 py-1">{['requested', 'scheduled', 'completed', 'cancelled'].map((s) => <option key={s}>{s}</option>)}</select></td><td>{fmt(b.createdAt)}</td></tr>)}
          {!rows.length && <tr><td colSpan="7" className="p-6 text-center text-slate-400">No service requests</td></tr>}</tbody></table></Card>
    </div>
  );
}
