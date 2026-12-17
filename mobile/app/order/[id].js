import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../../src/firebase';
import { C, Header, Badge, inr, shortId, fmtDate } from '../../src/ui';

const STEPS = ['placed', 'confirmed', 'shipped', 'delivered'];
export default function OrderDetail() {
  const { id } = useLocalSearchParams(); const [o, setO] = useState(undefined);
  useEffect(() => onSnapshot(doc(db, 'orders', id), (s) => setO(s.exists() ? { id: s.id, ...s.data() } : null), () => setO(null)), [id]);
  if (o === undefined) return <View style={{ flex: 1 }}><Header title="Order" /><ActivityIndicator style={{ marginTop: 40 }} color={C.blue} /></View>;
  if (o === null) return <View style={{ flex: 1 }}><Header title="Order" /><Text style={{ padding: 24 }}>Order not found.</Text></View>;
  const idx = STEPS.indexOf(o.status);
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title={`Order ${shortId(o.id)}`} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 16, gap: 10, borderWidth: 1, borderColor: C.border }}>
          <Text style={{ fontWeight: '800' }}>Order tracking (live)</Text>
          {o.status === 'cancelled' ? <Badge text="cancelled" /> : STEPS.map((s, i) => (
            <View key={s} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: i <= idx ? C.green : C.border, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 11 }}>{i <= idx ? '✓' : ''}</Text></View>
              <Text style={{ textTransform: 'capitalize', fontWeight: i === idx ? '800' : '400', color: i <= idx ? C.text : C.mute }}>{s}</Text>
            </View>))}
        </View>
        <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 16, gap: 6, borderWidth: 1, borderColor: C.border }}>
          <Text style={{ fontWeight: '800' }}>Items</Text>
          {o.items.map((i) => <View key={i.productId} style={{ flexDirection: 'row' }}><Text style={{ flex: 1 }}>{i.qty} × {i.name}</Text><Text>{inr(i.unitPrice * i.qty)}</Text></View>)}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}><Text style={{ fontWeight: '800' }}>Total</Text><Text style={{ fontWeight: '800', color: C.blue }}>{inr(o.total)}</Text></View>
        </View>
        <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 16, gap: 4, borderWidth: 1, borderColor: C.border }}>
          <Text style={{ fontWeight: '800' }}>Delivery</Text>
          <Text>{o.address?.text}</Text>
          {o.address?.lat != null && <Text style={{ color: C.mute, fontSize: 12 }}>{o.address.lat.toFixed(5)}, {o.address.lng.toFixed(5)}</Text>}
          <Text style={{ color: C.mute, marginTop: 6 }}>Payment: {o.paymentMethod === 'cod' ? 'Cash on delivery' : `Razorpay · ${o.paymentStatus}`}{o.razorpayPaymentId ? `\nPayment ID: ${o.razorpayPaymentId}` : ''}</Text>
          <Text style={{ color: C.mute }}>Placed: {fmtDate(o.createdAt)}</Text>
        </View>
      </ScrollView>
    </View>
  );
}
