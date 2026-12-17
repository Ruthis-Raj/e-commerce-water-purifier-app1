import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth, useCart, useProducts, isApprovedDealer, priceFor } from '../../src/context';
import { C, Btn, Header, ProductImage, Badge, inr } from '../../src/ui';

export default function ProductDetail() {
  const { id } = useLocalSearchParams(); const router = useRouter();
  const products = useProducts(), { profile } = useAuth(), { add } = useCart();
  const [qty, setQty] = useState(1);
  const p = products?.find((x) => x.id === id);
  if (!p) return <View style={{ flex: 1 }}><Header title="Product" /><Text style={{ padding: 24, color: C.mute }}>Product not found.</Text></View>;
  const approved = isApprovedDealer(profile), unit = priceFor(p, profile);
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Product details" />
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <ProductImage product={p} />
        <View style={{ padding: 18, gap: 8 }}>
          <Badge text={p.category} />
          <Text style={{ fontSize: 22, fontWeight: '800', color: C.text }}>{p.name}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
            <Text style={{ fontSize: 26, fontWeight: '800', color: C.blue }}>{inr(unit)}</Text>
            {approved && <Text style={{ color: C.mute, textDecorationLine: 'line-through' }}>{inr(p.price)} retail</Text>}
          </View>
          <Text style={{ color: p.stock > 0 ? C.green : C.red, fontWeight: '600' }}>{p.stock > 0 ? `In stock (${p.stock})` : 'Out of stock'}</Text>
          <Text style={{ color: C.mute, lineHeight: 21 }}>{p.description}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginVertical: 10 }}>
            <Pressable onPress={() => setQty((q) => Math.max(1, q - 1))} style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: C.sky, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 22, color: C.blue }}>−</Text></Pressable>
            <Text style={{ fontSize: 18, fontWeight: '700' }}>{qty}</Text>
            <Pressable onPress={() => setQty((q) => Math.min(p.stock || 1, q + 1))} style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: C.sky, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 22, color: C.blue }}>+</Text></Pressable>
            <Text style={{ marginLeft: 'auto', fontWeight: '800', fontSize: 16 }}>{inr(unit * qty)}</Text>
          </View>
          <Btn title="Add to cart" disabled={p.stock <= 0} onPress={() => { add(p, qty); router.back(); }} />
          <Btn title="Buy now" kind="dark" disabled={p.stock <= 0} onPress={() => { add(p, qty); router.push('/checkout'); }} />
        </View>
      </ScrollView>
    </View>
  );
}
