import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Animated } from 'react-native';
import { Redirect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../src/context';
import { C } from '../src/ui';

export default function Splash() {
  const { user, profile, loading } = useAuth();
  const [done, setDone] = useState(false);
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(a, { toValue: 1, duration: 900, useNativeDriver: true }).start(); const t = setTimeout(() => setDone(true), 1600); return () => clearTimeout(t); }, []);
  if (done && !loading) return <Redirect href={user && profile ? '/home' : '/login'} />;
  return (
    <View style={{ flex: 1, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ opacity: a, transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }], alignItems: 'center' }}>
        <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="water" size={52} color="#fff" /></View>
        <Text style={{ color: '#fff', fontSize: 32, fontWeight: '800', marginTop: 18, letterSpacing: 1 }}>Califnco</Text>
        <Text style={{ color: '#93C5FD', marginTop: 4 }}>Pure water, delivered & serviced</Text>
      </Animated.View>
    </View>
  );
}
