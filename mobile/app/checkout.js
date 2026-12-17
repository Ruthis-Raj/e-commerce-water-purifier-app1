import React, { useState } from 'react';
import { View, Text, ScrollView, Alert, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { auth, db, API_BASE } from '../src/firebase';
import { useAuth, useCart, isApprovedDealer, DEALER_MIN_UNITS } from '../src/context';
import { notify } from '../src/notify';
import { MapPicker, RazorpaySheet } from '../src/webviews';
import { C, Btn, Field, Header, inr, shortId } from '../src/ui';

export default function Checkout() {
  const router = useRouter(); const { user, profile } = useAuth(); const { lines, total, count, clear } = useCart();
  const [addr, setAddr] = useState(''), [geo, setGeo] = useState(null), [phone, setPhone] = useState(profile?.phone || '');
  const [method, setMethod] = useState('razorpay'), [map, setMap] = useState(false), [busy, setBusy] = useState(false), [rz, setRz] = useState(null);
  const approved = isApprovedDealer(profile), blocked = profile?.role === 'dealer' && !approved;

  const createOrder = async (payment) => {
    const ref = await addDoc(collection(db, 'orders'), {
      uid: user.uid, userName: profile.name, userEmail: profile.email, userPhone: phone,
      orderType: approved ? 'dealer' : 'customer',
      items: lines.map((l) => ({ productId: l.product.id, name: l.product.name, qty: l.qty, unitPrice: l.unit })),
      total, status: 'placed', ...payment,
      address: { text: addr.trim(), lat: geo?.lat ?? null, lng: geo?.lng ?? null },
      createdAt: serverTimestamp(),
    });
    clear();
    notify(user.uid, 'Order placed', `Order ${shortId(ref.id)} for ${inr(total)} received (${payment.paymentMethod === 'cod' ? 'pay on delivery' : 'paid online'}).`, { email: profile.email, phone });
    router.replace(`/order/${ref.id}`);
  };

  const validate = () => {
    if (blocked) { Alert.alert('Dealer approval pending', 'Wholesale ordering unlocks once the admin approves your dealer account.'); return false; }
    if (!lines.length) { Alert.alert('Cart is empty'); return false; }
    if (approved && count < DEALER_MIN_UNITS) { Alert.alert('Bulk minimum', `Dealer orders need at least ${DEALER_MIN_UNITS} units.`); return false; }
    if (addr.trim().length < 8 || phone.replace(/\D/g, '').length < 10) { Alert.alert('Delivery details', 'Enter a delivery address (or pick it on the map) and a 10-digit phone number.'); return false; }
    return true;
  };

  const place = async () => {
    if (!validate()) return;
    setBusy(true);
    try {
      if (method === 'cod') { await createOrder({ paymentMethod: 'cod', paymentStatus: 'pending' }); }
      else {
        if (!API_BASE) throw new Error('EXPO_PUBLIC_API_BASE is not set (the deployed admin URL that hosts the Razorpay API).');
        const r = await fetch(`${API_BASE}/api/create-order`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await auth.currentUser.getIdToken()}` }, body: JSON.stringify({ amount: total }) });
        const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Could not start payment');
        setRz(j);
      }
    } catch (e) { Alert.alert('Could not continue', e.message); }
    setBusy(false);
  };

  const onRz = async (m) => {
    const data = rz; setRz(null);
    if (m.type === 'dismiss') return Alert.alert('Payment cancelled', 'No order was created.');
    if (m.type === 'failed') return Alert.alert('Payment failed', (m.error || 'The payment did not go through.') + '\nNo order was created.');
    setBusy(true);
    try { // order is created ONLY after the server verifies Razorpay's signature
      const v = await fetch(`${API_BASE}/api/verify-payment`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId: m.orderId, paymentId: m.paymentId, signature: m.signature }) });
      const vj = await v.json();
      if (!v.ok || !vj.verified) throw new Error('Payment signature could not be verified.');
      await createOrder({ paymentMethod: 'razorpay', paymentStatus: 'paid', razorpayOrderId: m.orderId, razorpayPaymentId: m.paymentId });
    } catch (e) { Alert.alert('Payment not confirmed', e.message); }
    setBusy(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Checkout" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
        <Text style={{ fontWeight: '800', fontSize: 16 }}>Order summary</Text>
        {lines.map((l) => <View key={l.product.id} style={{ flexDirection: 'row' }}><Text style={{ flex: 1 }} numberOfLines={1}>{l.qty} × {l.product.name}</Text><Text style={{ fontWeight: '700' }}>{inr(l.sub)}</Text></View>)}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderColor: C.border, paddingTop: 8 }}><Text style={{ fontWeight: '800' }}>Total</Text><Text style={{ fontWeight: '800', color: C.blue, fontSize: 18 }}>{inr(total)}</Text></View>
        <Text style={{ fontWeight: '800', fontSize: 16, marginTop: 8 }}>Delivery address</Text>
        <Btn title={geo ? 'Change location on map' : 'Pick location on map (OpenStreetMap)'} kind="ghost" onPress={() => setMap(true)} />
        {geo && <Text style={{ color: C.mute, fontSize: 12 }}>Saved coordinates: {geo.lat.toFixed(5)}, {geo.lng.toFixed(5)}</Text>}
        <Field placeholder="Full address" multiline value={addr} onChangeText={setAddr} style={{ height: 80, paddingTop: 12, textAlignVertical: 'top' }} />
        <Field placeholder="Phone" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
        <Text style={{ fontWeight: '800', fontSize: 16, marginTop: 8 }}>Payment</Text>
        {[['razorpay', 'Pay online (Razorpay — test mode)'], ['cod', 'Cash on delivery']].map(([k, label]) => (
          <Pressable key={k} onPress={() => setMethod(k)} style={{ padding: 14, borderRadius: 12, borderWidth: 1.5, borderColor: method === k ? C.blue : C.border, backgroundColor: method === k ? C.sky : '#fff' }}>
            <Text style={{ fontWeight: '600' }}>{method === k ? '● ' : '○ '}{label}</Text>
          </Pressable>
        ))}
        {method === 'razorpay' && <Text style={{ color: C.mute, fontSize: 12 }}>Test card: 4111 1111 1111 1111, any future expiry, any CVV, OTP 1234 if asked.</Text>}
        <Btn title={method === 'cod' ? `Place order · ${inr(total)}` : `Pay ${inr(total)}`} onPress={place} loading={busy} />
      </ScrollView>
      <MapPicker visible={map} initial={geo} onClose={() => setMap(false)} onPick={(p) => { setGeo({ lat: p.lat, lng: p.lng }); if (p.text) setAddr(p.text); setMap(false); }} />
      <RazorpaySheet visible={!!rz} data={rz} prefill={{ name: profile?.name, email: profile?.email, contact: phone }} onResult={onRz} />
    </View>
  );
}
