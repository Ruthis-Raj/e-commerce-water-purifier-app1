import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db, firebaseConfigured } from '../src/firebase';
import { AuthProvider, ProductsProvider, CartProvider, useAuth } from '../src/context';
import { C } from '../src/ui';

let Notifications = null;
try { Notifications = require('expo-notifications'); Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowAlert: true, shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) }); } catch {}

// Shows a device notification when a new Firestore notification doc arrives for this user.
// (Real remote FCM push needs a development/production build + google-services.json; see README.)
function NotificationBridge() {
  const { user } = useAuth();
  useEffect(() => {
    if (!user || !Notifications) return;
    Notifications.requestPermissionsAsync().catch(() => {});
    let first = true;
    return onSnapshot(query(collection(db, 'notifications'), where('uid', '==', user.uid)), (s) => {
      if (!first) s.docChanges().forEach((c) => { if (c.type === 'added') Notifications.scheduleNotificationAsync({ content: { title: c.doc.data().title, body: c.doc.data().body }, trigger: null }).catch(() => {}); });
      first = false;
    }, () => {});
  }, [user]);
  return null;
}

export default function Root() {
  if (!firebaseConfigured) return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 28, backgroundColor: C.navy }}>
      <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800', marginBottom: 12 }}>Firebase is not configured</Text>
      <Text style={{ color: '#CBD5E1', lineHeight: 22 }}>Copy mobile/.env.example to mobile/.env, fill the EXPO_PUBLIC_FIREBASE_* values from your Firebase web app, then restart with: npx expo start -c</Text>
    </View>
  );
  return (
    <AuthProvider><ProductsProvider><CartProvider>
      <StatusBar style="light" /><NotificationBridge />
      <Stack screenOptions={{ headerShown: false }} />
    </CartProvider></ProductsProvider></AuthProvider>
  );
}
