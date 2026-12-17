import React from 'react';
import { Redirect, Tabs } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth, useCart } from '../../src/context';
import { C } from '../../src/ui';

export default function TabsLayout() {
  const { user, profile, loading } = useAuth(); const { count } = useCart();
  if (loading || (user && !profile)) return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator color={C.blue} size="large" /></View>;
  if (!user) return <Redirect href="/login" />;
  const icon = (n) => ({ color, size }) => <Ionicons name={n} size={size} color={color} />;
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.blue }}>
      <Tabs.Screen name="home" options={{ title: 'Shop', tabBarIcon: icon('storefront') }} />
      <Tabs.Screen name="cart" options={{ title: 'Cart', tabBarIcon: icon('cart'), tabBarBadge: count || undefined }} />
      <Tabs.Screen name="orders" options={{ title: 'Orders', tabBarIcon: icon('receipt') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('person') }} />
    </Tabs>
  );
}
