import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth, useCart, useProducts, isApprovedDealer, priceFor } from '../../src/context';
import { CATEGORIES } from '../../src/data/products';
import { C, Field, Chip, ProductImage, inr } from '../../src/ui';

export default function Home() {
  const { profile } = useAuth(); const products = useProducts(); const { add } = useCart(); const router = useRouter();
  const [q, setQ] = useState(''), [cat, setCat] = useState('All');
  const list = useMemo(() => (products || []).filter((p) => (cat === 'All' || p.category === cat) && p.name.toLowerCase().includes(q.trim().toLowerCase())), [products, q, cat]);
  const dealer = profile?.role === 'dealer', approved = isApprovedDealer(profile);
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ backgroundColor: C.navy, paddingTop: 50, paddingHorizontal: 16, paddingBottom: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#93C5FD' }}>Hello,</Text>
            <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800' }}>{profile?.name}</Text>
          </View>
          <Pressable onPress={() => router.push('/notifications')} hitSlop={10}><Ionicons name="notifications" size={26} color="#fff" /></Pressable>
        </View>
        <Field placeholder="Search purifiers, filters, pumps…" value={q} onChangeText={setQ} />
      </View>
      {dealer && <View style={{ backgroundColor: approved ? '#DCFCE7' : '#FEF3C7', padding: 10 }}>
        <Text style={{ color: approved ? '#166534' : '#92400E', fontWeight: '600', textAlign: 'center' }}>
          {approved ? 'Dealer account approved — wholesale prices active' : profile.dealerStatus === 'rejected' ? 'Dealer application rejected — contact Califnco' : 'Dealer approval pending — retail prices shown, ordering locked'}
        </Text></View>}
      <View style={{ height: 52 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, alignItems: 'center' }}>
          {['All', ...CATEGORIES].map((c) => <Chip key={c} label={c} active={cat === c} onPress={() => setCat(c)} />)}
        </ScrollView>
      </View>
      {!products ? <ActivityIndicator style={{ marginTop: 40 }} color={C.blue} size="large" /> : (
        <FlatList data={list} keyExtractor={(p) => p.id} numColumns={2} columnWrapperStyle={{ gap: 12 }} contentContainerStyle={{ padding: 16, gap: 12 }}
          ListEmptyComponent={<Text style={{ textAlign: 'center', color: C.mute, marginTop: 40 }}>No products match your search.</Text>}
          renderItem={({ item: p }) => (
            <Pressable onPress={() => router.push(`/product/${p.id}`)} style={{ flex: 1, backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: C.border }}>
              <ProductImage product={p} />
              <View style={{ padding: 10 }}>
                <Text numberOfLines={2} style={{ fontWeight: '700', color: C.text, minHeight: 36 }}>{p.name}</Text>
                <Text style={{ color: C.mute, fontSize: 11, marginVertical: 2 }}>{p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View>
                    <Text style={{ fontWeight: '800', color: C.blue, fontSize: 16 }}>{inr(priceFor(p, profile))}</Text>
                    {approved && <Text style={{ color: C.mute, fontSize: 11, textDecorationLine: 'line-through' }}>{inr(p.price)}</Text>}
                  </View>
                  <Pressable disabled={p.stock <= 0} onPress={() => add(p)} style={{ backgroundColor: p.stock > 0 ? C.blue : C.mute, borderRadius: 10, padding: 8 }}><Ionicons name="add" size={20} color="#fff" /></Pressable>
                </View>
              </View>
            </Pressable>
          )} />
      )}
    </View>
  );
}
