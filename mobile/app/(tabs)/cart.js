import React from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth, useCart, DEALER_MIN_UNITS, isApprovedDealer } from '../../src/context';
import { C, Btn, ProductImage, inr } from '../../src/ui';

export default function Cart() {
  const { lines, total, count, setQty } = useCart(); const { profile } = useAuth(); const router = useRouter();
  const approved = isApprovedDealer(profile);
  const short = approved && count < DEALER_MIN_UNITS;
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ backgroundColor: C.navy, paddingTop: 50, padding: 16 }}><Text style={{ color: '#fff', fontSize: 20, fontWeight: '800' }}>My cart</Text></View>
      <FlatList data={lines} keyExtractor={(l) => l.product.id} contentContainerStyle={{ padding: 16, gap: 10 }}
        ListEmptyComponent={<Text style={{ textAlign: 'center', color: C.mute, marginTop: 60 }}>Your cart is empty.</Text>}
        renderItem={({ item: l }) => (
          <View style={{ flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12, padding: 10, gap: 12, borderWidth: 1, borderColor: C.border }}>
            <View style={{ width: 80 }}><ProductImage product={l.product} style={{ borderRadius: 8 }} /></View>
            <View style={{ flex: 1 }}>
              <Text numberOfLines={2} style={{ fontWeight: '700' }}>{l.product.name}</Text>
              <Text style={{ color: C.mute }}>{inr(l.unit)} each</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 6 }}>
                <Pressable onPress={() => setQty(l.product.id, l.qty - 1)}><Text style={{ fontSize: 24, color: C.blue }}>−</Text></Pressable>
                <Text style={{ fontWeight: '700' }}>{l.qty}</Text>
                <Pressable onPress={() => setQty(l.product.id, l.qty + 1)}><Text style={{ fontSize: 22, color: C.blue }}>+</Text></Pressable>
                <Pressable onPress={() => setQty(l.product.id, 0)} style={{ marginLeft: 'auto' }}><Text style={{ color: C.red, fontWeight: '600' }}>Remove</Text></Pressable>
              </View>
            </View>
            <Text style={{ fontWeight: '800' }}>{inr(l.sub)}</Text>
          </View>
        )} />
      {lines.length > 0 && (
        <View style={{ padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderColor: C.border, gap: 8 }}>
          {short && <Text style={{ color: C.amber }}>Dealer bulk orders need at least {DEALER_MIN_UNITS} units (you have {count}).</Text>}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ fontSize: 16 }}>Total ({count} items)</Text><Text style={{ fontSize: 20, fontWeight: '800', color: C.blue }}>{inr(total)}</Text></View>
          <Btn title="Checkout" disabled={short} onPress={() => router.push('/checkout')} />
        </View>
      )}
    </View>
  );
}
