import React from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, StyleSheet, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Rect, Circle, Path, Line } from 'react-native-svg';

export const C = { navy: '#0A1F44', blue: '#1E6FEB', sky: '#E8F1FF', bg: '#F5F8FD', white: '#fff', text: '#0F172A', mute: '#64748B', border: '#E2E8F0', green: '#16A34A', red: '#DC2626', amber: '#D97706' };
export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
export const shortId = (id) => '#' + String(id).slice(0, 6).toUpperCase();
export const fmtDate = (ts) => (ts?.toDate ? ts.toDate().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '');

export function Btn({ title, onPress, loading, disabled, kind = 'primary', style }) {
  const bg = kind === 'primary' ? C.blue : kind === 'dark' ? C.navy : C.white;
  const fg = kind === 'ghost' ? C.blue : C.white;
  return (
    <Pressable onPress={onPress} disabled={disabled || loading} style={[s.btn, { backgroundColor: bg, borderColor: C.blue, borderWidth: kind === 'ghost' ? 1.5 : 0, opacity: disabled ? 0.5 : 1 }, style]}>
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[s.btnT, { color: fg }]}>{title}</Text>}
    </Pressable>
  );
}
export const Field = (p) => <TextInput placeholderTextColor={C.mute} {...p} style={[s.input, p.style]} />;
export const Chip = ({ label, active, onPress }) => (
  <Pressable onPress={onPress} style={[s.chip, active && { backgroundColor: C.blue, borderColor: C.blue }]}>
    <Text style={{ color: active ? '#fff' : C.text, fontWeight: '600', fontSize: 13 }}>{label}</Text>
  </Pressable>
);
export function Header({ title, right }) {
  const router = useRouter();
  return (
    <View style={s.header}>
      <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} hitSlop={10}><Ionicons name="arrow-back" size={24} color="#fff" /></Pressable>
      <Text style={s.headerT} numberOfLines={1}>{title}</Text>
      <View style={{ width: 24 }}>{right}</View>
    </View>
  );
}
export const STATUS_COLOR = { placed: C.amber, confirmed: C.blue, shipped: '#7C3AED', delivered: C.green, cancelled: C.red, requested: C.amber, scheduled: C.blue, completed: C.green, pending: C.amber, approved: C.green, rejected: C.red };
export const Badge = ({ text }) => (
  <View style={{ backgroundColor: (STATUS_COLOR[text] || C.mute) + '22', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20, alignSelf: 'flex-start' }}>
    <Text style={{ color: STATUS_COLOR[text] || C.mute, fontWeight: '700', fontSize: 12, textTransform: 'capitalize' }}>{text}</Text>
  </View>
);

// Product picture: uses product.imageUrl when the admin has set one (e.g. a Cloudinary/ImgBB URL),
// otherwise draws a clean category illustration so there is never a broken image.
const COLORS = { 'Water Purifiers': '#1E6FEB', 'RO Systems': '#0891B2', 'UV Purifiers': '#7C3AED', 'Water Dispensers': '#0F766E', 'Water Pumps': '#EA580C', Filters: '#0284C7', Membranes: '#4F46E5', 'Spare Parts': '#475569', Accessories: '#DB2777' };
export function ProductImage({ product, style }) {
  const [failed, setFailed] = React.useState(false);
  if (product.imageUrl && !failed) return <Image source={{ uri: product.imageUrl }} onError={() => setFailed(true)} resizeMode="contain" style={[{ width: '100%', aspectRatio: 1, backgroundColor: '#fff' }, style]} />;
  const c = COLORS[product.category] || C.blue, cat = product.category, D = '#0A1F44';
  let art;
  if (cat === 'Water Dispensers') art = <><Rect x="36" y="4" width="28" height="22" rx="8" fill="#BFDBFE" /><Rect x="32" y="22" width="36" height="66" rx="6" fill={c} /><Rect x="38" y="30" width="24" height="14" rx="3" fill="#fff" opacity=".9" /><Rect x="38" y="52" width="9" height="6" fill="#DC2626" /><Rect x="53" y="52" width="9" height="6" fill="#2563EB" /><Rect x="36" y="74" width="28" height="5" fill={D} /></>;
  else if (cat === 'Water Pumps') art = <><Rect x="22" y="30" width="30" height="12" rx="3" fill={D} /><Circle cx="45" cy="58" r="22" fill={c} /><Circle cx="45" cy="58" r="9" fill="#fff" /><Rect x="62" y="48" width="28" height="10" rx="3" fill={D} /></>;
  else if (cat === 'Filters') art = <><Rect x="32" y="14" width="36" height="10" rx="3" fill={D} /><Rect x="36" y="22" width="28" height="56" rx="5" fill={c} /><Rect x="32" y="76" width="36" height="10" rx="3" fill={D} /><Line x1="40" y1="30" x2="40" y2="70" stroke="#fff" strokeWidth="2" /><Line x1="50" y1="30" x2="50" y2="70" stroke="#fff" strokeWidth="2" /><Line x1="60" y1="30" x2="60" y2="70" stroke="#fff" strokeWidth="2" /></>;
  else if (cat === 'Membranes') art = <><Rect x="12" y="38" width="76" height="24" rx="12" fill={c} /><Rect x="18" y="38" width="7" height="24" fill={D} /><Rect x="75" y="38" width="7" height="24" fill={D} /><Line x1="34" y1="42" x2="34" y2="58" stroke="#fff" strokeWidth="2" /><Line x1="46" y1="42" x2="46" y2="58" stroke="#fff" strokeWidth="2" /><Line x1="58" y1="42" x2="58" y2="58" stroke="#fff" strokeWidth="2" /></>;
  else if (cat === 'Spare Parts') art = <><Circle cx="50" cy="50" r="30" stroke={c} strokeWidth="10" strokeDasharray="9 7" fill="none" /><Circle cx="50" cy="50" r="22" fill={c} /><Circle cx="50" cy="50" r="9" fill="#fff" /></>;
  else if (cat === 'Accessories') art = <><Path d="M28 74 V42 a16 16 0 0 1 32 0 V50" stroke={c} strokeWidth="9" fill="none" /><Rect x="54" y="48" width="12" height="10" rx="2" fill={D} /><Circle cx="60" cy="72" r="5" fill="#38BDF8" /></>;
  else art = <><Rect x="24" y="14" width="52" height="60" rx="9" fill={c} /><Rect x="30" y="21" width="40" height="26" rx="5" fill="#fff" opacity=".92" /><Circle cx="50" cy="34" r="7" fill={c} />{cat === 'UV Purifiers' && <Path d="M52 26 L45 36 H51 L48 44 L56 33 H50 Z" fill="#FACC15" />}{cat === 'RO Systems' && <><Circle cx="38" cy="58" r="3" fill="#fff" /><Circle cx="50" cy="58" r="3" fill="#fff" /><Circle cx="62" cy="58" r="3" fill="#fff" /></>}<Rect x="44" y="74" width="12" height="9" rx="2" fill={D} /></>;
  return (
    <View style={[{ width: '100%', aspectRatio: 1, backgroundColor: c + '18', alignItems: 'center', justifyContent: 'center' }, style]}>
      <Svg width="80%" height="80%" viewBox="0 0 100 100">{art}</Svg>
    </View>
  );
}

const s = StyleSheet.create({
  btn: { height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  btnT: { fontSize: 16, fontWeight: '700' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingHorizontal: 14, height: 50, fontSize: 15, color: C.text },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: C.border, backgroundColor: '#fff', marginRight: 8 },
  header: { backgroundColor: C.navy, paddingTop: 48, paddingBottom: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerT: { flex: 1, color: '#fff', fontSize: 18, fontWeight: '700' },
});
