import React from 'react';
import { useCollection, Card, Loading, inr } from '../lib/util.jsx';

export default function Sales() {
  const { data, loading, error } = useCollection('orders');
  if (loading || error) return <Loading error={error} />;
  const valid = data.filter((o) => o.status !== 'cancelled');
  const sum = (l) => l.reduce((a, o) => a + (o.total || 0), 0);
  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (6 - i)); return d; });
  const perDay = days.map((d) => ({ label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), v: sum(valid.filter((o) => { const t = o.createdAt?.toDate?.(); return t && t >= d && t < new Date(d.getTime() + 864e5); })) }));
  const max = Math.max(1, ...perDay.map((x) => x.v));
  const top = {}; valid.forEach((o) => o.items?.forEach((i) => { top[i.name] = (top[i.name] || 0) + i.qty; }));
  const topList = Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const cards = [['Total sales (excl. cancelled)', inr(sum(valid))], ['Paid online', inr(sum(valid.filter((o) => o.paymentStatus === 'paid')))], ['Customer orders', inr(sum(valid.filter((o) => o.orderType === 'customer')))], ['Dealer bulk orders', inr(sum(valid.filter((o) => o.orderType === 'dealer')))]];
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-[#0A1F44]">Sales statistics</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{cards.map(([l, v]) => <Card key={l} className="p-4"><p className="text-slate-500 text-sm">{l}</p><p className="text-2xl font-extrabold text-blue-700">{v}</p></Card>)}</div>
      <Card className="p-4"><h3 className="font-bold mb-4">Last 7 days</h3><div className="flex items-end gap-3 h-48">{perDay.map((x) => <div key={x.label} className="flex-1 flex flex-col items-center justify-end h-full"><span className="text-xs mb-1">{x.v ? inr(x.v) : ''}</span><div className="w-full bg-blue-500 rounded-t" style={{ height: `${(x.v / max) * 100}%`, minHeight: x.v ? 4 : 0 }} /><span className="text-xs text-slate-500 mt-1">{x.label}</span></div>)}</div></Card>
      <Card className="p-4"><h3 className="font-bold mb-2">Top selling products</h3>{topList.length ? topList.map(([n, q]) => <div key={n} className="flex justify-between py-1 border-t first:border-0"><span>{n}</span><b>{q} units</b></div>) : <p className="text-slate-400">No sales yet</p>}</Card>
    </div>
  );
}
