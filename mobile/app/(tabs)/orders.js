import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../../src/firebase';
import { useAuth } from '../../src/context';
import { C, Badge, inr, shortId, fmtDate } from '../../src/ui';

export default function Orders() {
  const { user } = useAuth(); const router = useRouter(); const [orders, setOrders] = useState(null);
  useEffect(() => onSnapshot(query(collection(db, 'orders'), where('uid', '==', user.uid)),
    (s) => setOrders(s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 9e9) - (a.createdAt?.seconds || 9e9))),
    () => setOrders([])), [user.uid]);
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ backgroundColor: C.navy, paddingTop: 50, padding: 16 }}><Text style={{ color: '#fff', fontSize: 20, fontWeight: '800' }}>Order history</Text></View>
      {!orders ? <ActivityIndicator style={{ marginTop: 40 }} color={C.blue} /> : (
        <FlatList data={orders} keyExtractor={(o) => o.id} contentContainerStyle={{ padding: 16, gap: 10 }}
          ListEmptyComponent={<Text style={{ textAlign: 'center', color: C.mute, marginTop: 60 }}>No orders yet.</Text>}
          renderItem={({ item: o }) => (
            <Pressable onPress={() => router.push(`/order/${o.id}`)} style={{ backgroundColor: '#fff', borderRadius: 12, padding: 14, gap: 6, borderWidth: 1, borderColor: C.border }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ fontWeight: '800' }}>{shortId(o.id)}{o.orderType === 'dealer' ? ' · Bulk' : ''}</Text><Badge text={o.status} /></View>
              <Text style={{ color: C.mute }}>{fmtDate(o.createdAt)} · {o.items?.reduce((a, i) => a + i.qty, 0)} items</Text>
              <Text style={{ fontWeight: '800', color: C.blue }}>{inr(o.total)} <Text style={{ color: C.mute, fontWeight: '400' }}>· {o.paymentMethod === 'cod' ? 'COD' : `Online (${o.paymentStatus})`}</Text></Text>
            </Pressable>
          )} />
      )}
    </View>
  );
}
