import React, { useState } from 'react';
import { addDoc, collection, deleteDoc, doc, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useCollection, Card, Loading, inr } from '../lib/util.jsx';
import { PRODUCTS, CATEGORIES } from '../data/products.js';

const EMPTY = { name: '', category: CATEGORIES[0], description: '', price: '', wholesalePrice: '', stock: '', imageUrl: '' };
export default function Products() {
  const { data, loading, error } = useCollection('products');
  const [edit, setEdit] = useState(null), [q, setQ] = useState(''), [msg, setMsg] = useState('');
  if (loading || error) return <Loading error={error} />;
  const save = async (e) => {
    e.preventDefault();
    const { id, ...f } = edit;
    const body = { ...f, price: Number(f.price), wholesalePrice: Number(f.wholesalePrice), stock: Number(f.stock) };
    if (!body.name || !(body.price > 0) || !(body.wholesalePrice > 0) || body.wholesalePrice > body.price || !(body.stock >= 0)) return alert('Name, price > 0, wholesale price (≤ retail) and stock ≥ 0 are required.');
    try { id ? await setDoc(doc(db, 'products', id), body) : await addDoc(collection(db, 'products'), body); setEdit(null); } catch (x) { alert(x.message); }
  };
  const seed = async () => {
    if (!confirm('Load the 54-item starter catalogue? Existing products with the same IDs (P001–P054) will be overwritten.')) return;
    const b = writeBatch(db); PRODUCTS.forEach(({ id, ...p }) => b.set(doc(db, 'products', id), p));
    try { await b.commit(); setMsg('Starter catalogue loaded (54 products).'); } catch (x) { setMsg('Failed: ' + x.message); }
  };
  const rows = data.filter((p) => p.name?.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.id.localeCompare(b.id));
  const inp = 'w-full border rounded-lg px-3 py-2';
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center"><h2 className="text-2xl font-extrabold text-[#0A1F44] mr-auto">Products ({data.length})</h2>
        <input className="border rounded-lg px-3 py-2" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button onClick={seed} className="border border-blue-600 text-blue-700 rounded-lg px-3 py-2 text-sm">Load starter catalogue</button>
        <button onClick={() => setEdit({ ...EMPTY })} className="bg-blue-600 text-white rounded-lg px-4 py-2 font-semibold">+ Add product</button></div>
      {msg && <p className="text-sm text-green-700">{msg}</p>}
      <Card className="overflow-x-auto"><table className="w-full text-sm">
        <thead className="text-left text-slate-500 bg-slate-50"><tr><th className="p-3">ID</th><th>Name</th><th>Category</th><th>Retail</th><th>Wholesale</th><th>Stock</th><th></th></tr></thead>
        <tbody>{rows.map((p) => <tr key={p.id} className="border-t"><td className="p-3 font-mono text-xs">{p.id.slice(0, 8)}</td><td className="font-medium">{p.name}</td><td>{p.category}</td><td>{inr(p.price)}</td><td>{inr(p.wholesalePrice)}</td>
          <td><input type="number" min="0" defaultValue={p.stock} className="w-20 border rounded px-2 py-1" onBlur={(e) => Number(e.target.value) !== p.stock && updateDoc(doc(db, 'products', p.id), { stock: Number(e.target.value) })} /></td>
          <td className="whitespace-nowrap"><button className="text-blue-700 mr-3" onClick={() => setEdit({ ...p })}>Edit</button><button className="text-red-600" onClick={() => confirm(`Delete ${p.name}?`) && deleteDoc(doc(db, 'products', p.id))}>Delete</button></td></tr>)}
          {!rows.length && <tr><td colSpan="7" className="p-6 text-center text-slate-400">No products. Click “Load starter catalogue”.</td></tr>}</tbody></table></Card>
      {edit && <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-10"><form onSubmit={save} className="bg-white rounded-xl p-6 w-full max-w-lg space-y-3 max-h-[90vh] overflow-y-auto">
        <h3 className="font-bold text-lg">{edit.id ? 'Edit product' : 'Add product'}</h3>
        <input className={inp} placeholder="Name" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
        <select className={inp} value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <textarea className={inp} rows="3" placeholder="Description" value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
        <div className="grid grid-cols-3 gap-2">
          <input className={inp} type="number" placeholder="Retail ₹" value={edit.price} onChange={(e) => setEdit({ ...edit, price: e.target.value })} />
          <input className={inp} type="number" placeholder="Wholesale ₹" value={edit.wholesalePrice} onChange={(e) => setEdit({ ...edit, wholesalePrice: e.target.value })} />
          <input className={inp} type="number" placeholder="Stock" value={edit.stock} onChange={(e) => setEdit({ ...edit, stock: e.target.value })} /></div>
        <input className={inp} placeholder="Image URL (Cloudinary/ImgBB) — optional" value={edit.imageUrl} onChange={(e) => setEdit({ ...edit, imageUrl: e.target.value })} />
        <div className="flex gap-2 justify-end"><button type="button" onClick={() => setEdit(null)} className="px-4 py-2 border rounded-lg">Cancel</button><button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold">Save</button></div>
      </form></div>}
    </div>
  );
}
