import React, { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useCollection, Card, Badge, Loading, inr, shortId, fmt, ts, notifyUser } from '../lib/util.jsx';

const STATUSES = ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'];
export default function Orders({ type }) {
  const { data, loading, error } = useCollection('orders'); const [open, setOpen] = useState(null);
  if (loading || error) return <Loading error={error} />;
  const rows = data.filter((o) => o.orderType === type).sort((a, b) => ts(b) - ts(a));
  const setStatus = async (o, status) => {
    await updateDoc(doc(db, 'orders', o.id), { status });
    notifyUser({ id: o.uid, email: o.userEmail }, 'Order status updated', `Your order ${shortId(o.id)} is now ${status}.`);
  };
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-extrabold text-[#0A1F44]">{type === 'dealer' ? 'Dealer bulk orders' : 'Customer orders'} ({rows.length}) <span className="text-xs font-normal text-green-600">● live</span></h2>
      <Card className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-slate-500 bg-slate-50"><tr><th className="p-3">Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Placed</th></tr></thead>
        <tbody>{rows.map((o) => <React.Fragment key={o.id}><tr className="border-t align-top cursor-pointer hover:bg-slate-50" onClick={() => setOpen(open === o.id ? null : o.id)}>
          <td className="p-3 font-mono">{shortId(o.id)}</td><td>{o.userName}<div className="text-xs text-slate-400">{o.userPhone}</div></td><td>{o.items?.reduce((a, i) => a + i.qty, 0)}</td><td className="font-semibold">{inr(o.total)}</td>
          <td>{o.paymentMethod === 'cod' ? 'COD' : 'Razorpay'} <Badge v={o.paymentStatus} /></td>
          <td onClick={(e) => e.stopPropagation()}><select value={o.status} onChange={(e) => setStatus(o, e.target.value)} className="border rounded px-2 py-1">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></td><td>{fmt(o.createdAt)}</td></tr>
          {open === o.id && <tr className="bg-slate-50"><td colSpan="7" className="p-4 text-sm space-y-1">
            {o.items.map((i) => <div key={i.productId}>{i.qty} × {i.name} @ {inr(i.unitPrice)} = {inr(i.qty * i.unitPrice)}</div>)}
            <div className="pt-2"><b>Deliver to:</b> {o.address?.text}</div>
            {o.address?.lat != null && <a className="text-blue-700 underline" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${o.address.lat}&mlon=${o.address.lng}#map=17/${o.address.lat}/${o.address.lng}`}>View on OpenStreetMap ({o.address.lat.toFixed(5)}, {o.address.lng.toFixed(5)})</a>}
            {o.razorpayPaymentId && <div><b>Razorpay payment:</b> {o.razorpayPaymentId}</div>}</td></tr>}</React.Fragment>)}
          {!rows.length && <tr><td colSpan="7" className="p-6 text-center text-slate-400">No orders yet</td></tr>}</tbody></table></Card>
    </div>
  );
}
