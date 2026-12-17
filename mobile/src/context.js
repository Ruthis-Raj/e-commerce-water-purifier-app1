import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, collection, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';
import { PRODUCTS } from './data/products';
import { notify } from './notify';

export const DEALER_MIN_UNITS = 5; // bulk-order minimum (total units) for dealers
export const isApprovedDealer = (p) => p?.role === 'dealer' && p?.dealerStatus === 'approved';
export const priceFor = (prod, profile) => (isApprovedDealer(profile) ? prod.wholesalePrice : prod.price);

const AuthCtx = createContext(null), ProdCtx = createContext(null), CartCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);
export const useProducts = () => useContext(ProdCtx);
export const useCart = () => useContext(CartCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null), [profile, setProfile] = useState(null), [loading, setLoading] = useState(true);
  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); if (!u) { setProfile(null); setLoading(false); } }), []);
  useEffect(() => {
    if (!user) return;
    return onSnapshot(doc(db, 'users', user.uid),
      (s) => { setProfile(s.exists() ? { id: s.id, ...s.data() } : null); setLoading(false); },
      () => setLoading(false));
  }, [user]);

  const login = async (email, password, role) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const snap = await getDoc(doc(db, 'users', cred.user.uid));
    if (!snap.exists() || snap.data().role !== role) {
      await signOut(auth);
      throw new Error(role === 'dealer' ? 'This is not a dealer account.' : 'This is not a customer account. Dealers: switch to the Dealer tab.');
    }
  };
  const register = async ({ name, email, password, phone, role, shopName }) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: name });
    const data = { name, email: email.trim(), phone, role, createdAt: serverTimestamp() };
    if (role === 'dealer') { data.dealerStatus = 'pending'; data.shopName = shopName; }
    await setDoc(doc(db, 'users', cred.user.uid), data);
    notify(cred.user.uid, 'Welcome to Califnco Water',
      role === 'dealer' ? 'Your dealer registration is pending admin approval.' : 'Your account is ready. Happy shopping!',
      { email: data.email, phone });
  };
  const logout = () => signOut(auth);
  return <AuthCtx.Provider value={{ user, profile, loading, login, register, logout }}>{children}</AuthCtx.Provider>;
}

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState(null);
  useEffect(() => onSnapshot(collection(db, 'products'),
    (s) => { const l = s.docs.map((d) => ({ id: d.id, ...d.data() })); setProducts(l.length ? l : PRODUCTS); },
    () => setProducts(PRODUCTS)), []); // falls back to the bundled catalogue if Firestore is empty/unreachable
  return <ProdCtx.Provider value={products}>{children}</ProdCtx.Provider>;
}

export function CartProvider({ children }) {
  const { profile } = useAuth();
  const [items, setItems] = useState({});
  const add = (product, qty = 1) => setItems((s) => {
    const q = Math.min((s[product.id]?.qty || 0) + qty, product.stock ?? 999);
    return q > 0 ? { ...s, [product.id]: { product, qty: q } } : s;
  });
  const setQty = (id, qty) => setItems((s) => {
    if (!s[id]) return s;
    if (qty <= 0) { const { [id]: _, ...rest } = s; return rest; }
    return { ...s, [id]: { ...s[id], qty: Math.min(qty, s[id].product.stock ?? 999) } };
  });
  const clear = () => setItems({});
  const lines = useMemo(() => Object.values(items).map(({ product, qty }) => {
    const unit = priceFor(product, profile); return { product, qty, unit, sub: unit * qty };
  }), [items, profile]);
  const total = lines.reduce((a, l) => a + l.sub, 0);
  const count = lines.reduce((a, l) => a + l.qty, 0);
  return <CartCtx.Provider value={{ lines, total, count, add, setQty, clear }}>{children}</CartCtx.Provider>;
}
