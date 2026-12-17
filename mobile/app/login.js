import React, { useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context';
import { C, Btn, Field, Chip } from '../src/ui';

export default function Login() {
  const { login } = useAuth(); const router = useRouter();
  const [role, setRole] = useState('customer'), [email, setEmail] = useState(''), [pw, setPw] = useState(''), [busy, setBusy] = useState(false);
  const go = async () => {
    if (!email || !pw) return Alert.alert('Enter email and password');
    setBusy(true);
    try { await login(email, pw, role); router.replace('/home'); }
    catch (e) { Alert.alert('Login failed', e.message.replace('Firebase: ', '')); }
    setBusy(false);
  };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.navy }} contentContainerStyle={{ padding: 24, paddingTop: 90 }} keyboardShouldPersistTaps="handled">
      <Text style={{ color: '#fff', fontSize: 30, fontWeight: '800' }}>Welcome back</Text>
      <Text style={{ color: '#93C5FD', marginBottom: 24 }}>Sign in to Califnco Water</Text>
      <View style={{ flexDirection: 'row', marginBottom: 16 }}>
        <Chip label="Customer" active={role === 'customer'} onPress={() => setRole('customer')} />
        <Chip label="Dealer" active={role === 'dealer'} onPress={() => setRole('dealer')} />
      </View>
      <Field placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <Field placeholder="Password" secureTextEntry value={pw} onChangeText={setPw} style={{ marginTop: 12 }} />
      <Btn title={`Login as ${role}`} onPress={go} loading={busy} style={{ marginTop: 20 }} />
      <Btn title="Create an account" kind="ghost" onPress={() => router.push('/register')} style={{ marginTop: 12 }} />
    </ScrollView>
  );
}
