import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context';
import { C, Btn, Badge } from '../../src/ui';

export default function Profile() {
  const { profile, logout } = useAuth(); const router = useRouter();
  const row = (k, v) => v ? <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.mute }}>{k}</Text><Text style={{ fontWeight: '600' }}>{v}</Text></View> : null;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ backgroundColor: C.navy, paddingTop: 50, padding: 20, paddingBottom: 26 }}>
        <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800' }}>{profile.name}</Text>
        <Text style={{ color: '#93C5FD' }}>{profile.email}</Text>
      </View>
      <View style={{ margin: 16, backgroundColor: '#fff', borderRadius: 12, padding: 16, gap: 10, borderWidth: 1, borderColor: C.border }}>
        {row('Account type', profile.role === 'dealer' ? 'Dealer' : 'Customer')}
        {row('Phone', profile.phone)}
        {row('Shop', profile.shopName)}
        {profile.role === 'dealer' && <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.mute }}>Dealer status</Text><Badge text={profile.dealerStatus} /></View>}
      </View>
      <View style={{ marginHorizontal: 16, gap: 10 }}>
        <Btn title="Book a service" onPress={() => router.push('/service')} />
        <Btn title="Notifications" kind="ghost" onPress={() => router.push('/notifications')} />
        <Btn title="Logout" kind="dark" onPress={async () => { await logout(); router.replace('/login'); }} />
      </View>
    </ScrollView>
  );
}
