import React, { useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context';
import { C, Btn, Field, Chip } from '../src/ui';

export default function Register() {
  const { register } = useAuth(); const router = useRouter();
  const [f, setF] = useState({ role: 'customer', name: '', email: '', phone: '', password: '', shopName: '' }), [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v }));
  const go = async () => {
    if (!f.name || !f.email || f.password.length < 6 || f.phone.replace(/\D/g, '').length < 10) return Alert.alert('Check details', 'Name, email, 10-digit phone and a password of 6+ characters are required.');
    if (f.role === 'dealer' && !f.shopName) return Alert.alert('Shop name required');
    setBusy(true);
    try {
      await register(f);
      Alert.alert(f.role === 'dealer' ? 'Registered' : 'Welcome!', f.role === 'dealer' ? 'Your dealer account is pending admin approval. You can browse now; wholesale ordering unlocks after approval.' : 'Account created.');
      router.replace('/home');
    } catch (e) { Alert.alert('Registration failed', e.message.replace('Firebase: ', '')); }
    setBusy(false);
  };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.navy }} contentContainerStyle={{ padding: 24, paddingTop: 70, gap: 12 }} keyboardShouldPersistTaps="handled">
      <Text style={{ color: '#fff', fontSize: 28, fontWeight: '800' }}>Create account</Text>
      <View style={{ flexDirection: 'row' }}>
        <Chip label="Customer" active={f.role === 'customer'} onPress={() => set('role')('customer')} />
        <Chip label="Dealer" active={f.role === 'dealer'} onPress={() => set('role')('dealer')} />
      </View>
      <Field placeholder="Full name" value={f.name} onChangeText={set('name')} />
      {f.role === 'dealer' && <Field placeholder="Shop / business name" value={f.shopName} onChangeText={set('shopName')} />}
      <Field placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={f.email} onChangeText={set('email')} />
      <Field placeholder="Phone (10 digits)" keyboardType="phone-pad" value={f.phone} onChangeText={set('phone')} />
      <Field placeholder="Password (min 6)" secureTextEntry value={f.password} onChangeText={set('password')} />
      <Btn title="Register" onPress={go} loading={busy} />
      <Btn title="I already have an account" kind="ghost" onPress={() => router.back()} />
    </ScrollView>
  );
}
