import React, { useEffect, useState } from 'react';
import { View, Text, FlatList } from 'react-native';
import { collection, doc, onSnapshot, query, updateDoc, where } from 'firebase/firestore';
import { db } from '../src/firebase';
import { useAuth } from '../src/context';
import { C, Header, fmtDate } from '../src/ui';

export default function Notifications() {
  const { user } = useAuth(); const [list, setList] = useState([]);
  useEffect(() => onSnapshot(query(collection(db, 'notifications'), where('uid', '==', user.uid)), (s) => {
    const l = s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 9e9) - (a.createdAt?.seconds || 9e9));
    setList(l); l.filter((n) => !n.read).forEach((n) => updateDoc(doc(db, 'notifications', n.id), { read: true }).catch(() => {}));
  }, () => {}), [user.uid]);
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Notifications" />
      <FlatList data={list} keyExtractor={(n) => n.id} contentContainerStyle={{ padding: 16, gap: 10 }}
        ListEmptyComponent={<Text style={{ textAlign: 'center', color: C.mute, marginTop: 60 }}>No notifications yet.</Text>}
        renderItem={({ item: n }) => (
          <View style={{ backgroundColor: n.read ? '#fff' : C.sky, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: C.border }}>
            <Text style={{ fontWeight: '700' }}>{n.title}</Text><Text style={{ color: C.text }}>{n.body}</Text><Text style={{ color: C.mute, fontSize: 11, marginTop: 4 }}>{fmtDate(n.createdAt)}</Text>
          </View>)} />
    </View>
  );
}
