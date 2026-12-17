import React from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useCollection, Card, Badge, Loading, fmt, ts, notifyUser } from '../lib/util.jsx';

export default function Users({ kind }) {
  const { data, loading, error } = useCollection('users');
  if (loading || error) return <Loading error={error} />;
  const rows = data.filter((u) => u.role === kind).sort((a, b) => ts(b) - ts(a)), dealer = kind === 'dealer';
  const decide = async (u, status) => {
    await updateDoc(doc(db, 'users', u.id), { dealerStatus: status });
    notifyUser(u, status === 'approved' ? 'Dealer account approved' : 'Dealer application rejected',
      status === 'approved' ? 'Your dealer account is approved. Wholesale prices and bulk ordering are now active.' : 'Your dealer application was not approved. Please contact Califnco.');
  };
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-extrabold text-[#0A1F44]">{dealer ? 'Dealers & approval' : 'Customers'} ({rows.length})</h2>
      <Card className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-slate-500 bg-slate-50"><tr><th className="p-3">Name</th>{dealer && <th>Shop</th>}<th>Email</th><th>Phone</th><th>Joined</th>{dealer && <th>Status</th>}{dealer && <th>Action</th>}</tr></thead>
        <tbody>{rows.map((u) => <tr key={u.id} className="border-t"><td className="p-3 font-medium">{u.name}</td>{dealer && <td>{u.shopName}</td>}<td>{u.email}</td><td>{u.phone}</td><td>{fmt(u.createdAt)}</td>
          {dealer && <td><Badge v={u.dealerStatus} /></td>}
          {dealer && <td className="whitespace-nowrap">{u.dealerStatus !== 'approved' && <button className="bg-green-600 text-white rounded px-3 py-1 mr-2" onClick={() => decide(u, 'approved')}>Approve</button>}{u.dealerStatus !== 'rejected' && <button className="bg-red-600 text-white rounded px-3 py-1" onClick={() => decide(u, 'rejected')}>Reject</button>}</td>}</tr>)}
          {!rows.length && <tr><td colSpan="7" className="p-6 text-center text-slate-400">None yet</td></tr>}</tbody></table></Card>
    </div>
  );
}
