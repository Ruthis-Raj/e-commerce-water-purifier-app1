import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { addDoc, collection, onSnapshot, query, serverTimestamp, where } from 'firebase/firestore';
import { db } from '../src/firebase';
import { useAuth } from '../src/context';
import { notify } from '../src/notify';
import { C, Btn, Field, Chip, Header, Badge, fmtDate } from '../src/ui';

const TYPES = ['Installation', 'Repair', 'Filter change', 'Annual maintenance'];
export default function Service() {
  const { user, profile } = useAuth();
  const [type, setType] = useState(TYPES[0]), [product, setProduct] = useState(''), [date, setDate] = useState(''), [issue, setIssue] = useState(''), [busy, setBusy] = useState(false), [list, setList] = useState([]);
  useEffect(() => onSnapshot(query(collection(db, 'serviceBookings'), where('uid', '==', user.uid)),
    (s) => setList(s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 9e9) - (a.createdAt?.seconds || 9e9))), () => {}), [user.uid]);
  const submit = async () => {
    if (!product.trim() || !date.trim() || issue.trim().length < 5) return Alert.alert('Fill all fields', 'Product, preferred date and a short description are required.');
    setBusy(true);
    try {
      await addDoc(collection(db, 'serviceBookings'), { uid: user.uid, userName: profile.name, userPhone: profile.phone || '', type, product: product.trim(), preferredDate: date.trim(), issue: issue.trim(), status: 'requested', createdAt: serverTimestamp() });
      notify(user.uid, 'Service requested', `${type} request for ${product.trim()} received. We will contact you.`, { email: profile.email, phone: profile.phone });
      setProduct(''); setDate(''); setIssue(''); Alert.alert('Booked', 'Your service request has been sent.');
    } catch (e) { Alert.alert('Could not book', e.message); }
    setBusy(false);
  };
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Book a service" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }} keyboardShouldPersistTaps="handled">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>{TYPES.map((t) => <Chip key={t} label={t} active={type === t} onPress={() => setType(t)} />)}</ScrollView>
        <Field placeholder="Product / model" value={product} onChangeText={setProduct} />
        <Field placeholder="Preferred date (e.g. 20 Dec, morning)" value={date} onChangeText={setDate} />
        <Field placeholder="Describe the issue" multiline value={issue} onChangeText={setIssue} style={{ height: 90, paddingTop: 12, textAlignVertical: 'top' }} />
        <Btn title="Submit request" onPress={submit} loading={busy} />
        <Text style={{ fontWeight: '800', marginTop: 14 }}>My requests</Text>
        {list.length === 0 && <Text style={{ color: C.mute }}>No service requests yet.</Text>}
        {list.map((b) => (
          <View key={b.id} style={{ backgroundColor: '#fff', borderRadius: 12, padding: 12, gap: 4, borderWidth: 1, borderColor: C.border }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ fontWeight: '700' }}>{b.type} · {b.product}</Text><Badge text={b.status} /></View>
            <Text style={{ color: C.mute }}>{b.preferredDate} · {fmtDate(b.createdAt)}</Text>
          </View>))}
      </ScrollView>
    </View>
  );
}
