import React from 'react';
import { useCollection, Card, Badge, Loading, inr, shortId, fmt, ts } from '../lib/util.jsx';

export default function Dashboard({ go }) {
  const p = useCollection('products'), u = useCollection('users'), o = useCollection('orders'), s = useCollection('serviceBookings');
  const err = p.error || u.error || o.error || s.error;
  if (p.loading || u.loading || o.loading || s.loading || err) return <Loading error={err} />;
  const dealers = u.data.filter((x) => x.role === 'dealer');
  const stats = [
    ['Total products', p.data.length, 'products'], ['Total customers', u.data.filter((x) => x.role === 'customer').length, 'customers'],
    ['Total dealers', dealers.length, 'dealers'], ['Pending dealer approvals', dealers.filter((d) => d.dealerStatus === 'pending').length, 'dealers'],
    ['Total orders', o.data.length, 'orders'], ['Pending orders', o.data.filter((x) => x.status === 'placed').length, 'orders'],
    ['Completed orders', o.data.filter((x) => x.status === 'delivered').length, 'orders'], ['Service requests', s.data.length, 'services'],
  ];
  const recent = [...o.data].sort((a, b) => ts(b) - ts(a)).slice(0, 8);
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-[#0A1F44]">Dashboard <span className="text-xs font-normal text-green-600">● live</span></h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(([l, v, to]) => <button key={l} onClick={() => go(to)} className="text-left"><Card className="p-4 hover:border-blue-400"><p className="text-slate-500 text-sm">{l}</p><p className="text-3xl font-extrabold text-blue-700">{v}</p></Card></button>)}
      </div>
      <Card className="p-4">
        <h3 className="font-bold mb-3">Latest orders (real-time)</h3>
        <table className="w-full text-sm"><thead className="text-left text-slate-500"><tr><th>Order</th><th>Customer</th><th>Type</th><th>Total</th><th>Status</th><th>Placed</th></tr></thead>
          <tbody>{recent.map((x) => <tr key={x.id} className="border-t"><td className="py-2 font-mono">{shortId(x.id)}</td><td>{x.userName}</td><td className="capitalize">{x.orderType}</td><td>{inr(x.total)}</td><td><Badge v={x.status} /></td><td>{fmt(x.createdAt)}</td></tr>)}
            {!recent.length && <tr><td colSpan="6" className="py-6 text-center text-slate-400">No orders yet</td></tr>}</tbody></table>
      </Card>
    </div>
  );
}
