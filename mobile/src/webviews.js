import React, { useState } from 'react';
import { Modal, View, Text, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { Btn, Field, C } from './ui';

const safe = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

// OpenStreetMap (Leaflet) location picker. No API key / billing needed.
export function MapPicker({ visible, initial, onClose, onPick }) {
  const [pt, setPt] = useState(initial || null), [text, setText] = useState(''), [busy, setBusy] = useState(false);
  const c = initial || { lat: 13.0213, lng: 80.2231 }; // Saidapet, Chennai default
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#m{height:100%;margin:0}</style></head><body><div id="m"></div><script>
var map=L.map('m').setView([${c.lat},${c.lng}],15);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
var mk=${initial ? `L.marker([${c.lat},${c.lng}]).addTo(map)` : 'null'};
map.on('click',function(e){if(mk)mk.setLatLng(e.latlng);else mk=L.marker(e.latlng).addTo(map);
window.ReactNativeWebView.postMessage(JSON.stringify({lat:e.latlng.lat,lng:e.latlng.lng}));});
</script></body></html>`;
  const onMsg = async (e) => {
    const p = JSON.parse(e.nativeEvent.data); setPt(p); setBusy(true);
    try { // free reverse geocoding by OpenStreetMap Nominatim
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${p.lat}&lon=${p.lng}`, { headers: { 'Accept-Language': 'en' } });
      const j = await r.json(); if (j.display_name) setText(j.display_name);
    } catch {}
    setBusy(false);
  };
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1 }}>
        <View style={{ backgroundColor: C.navy, paddingTop: 48, padding: 14 }}><Text style={{ color: '#fff', fontWeight: '700', fontSize: 17 }}>Tap the map to set delivery location</Text></View>
        <WebView source={{ html }} onMessage={onMsg} originWhitelist={['*']} javaScriptEnabled style={{ flex: 1 }} />
        <View style={{ padding: 14, gap: 8, backgroundColor: '#fff' }}>
          {busy && <ActivityIndicator color={C.blue} />}
          <Text style={{ color: C.mute, fontSize: 12 }}>{pt ? `Lat ${pt.lat.toFixed(5)}, Lng ${pt.lng.toFixed(5)}` : 'No location selected'}</Text>
          <Field placeholder="Address (auto-filled, editable)" value={text} onChangeText={setText} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn title="Cancel" kind="ghost" onPress={onClose} style={{ flex: 1 }} />
            <Btn title="Use this location" disabled={!pt} onPress={() => onPick({ ...pt, text })} style={{ flex: 1 }} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

// Razorpay Standard Checkout inside a WebView (works in Expo Go, no native module). Test keys only.
export function RazorpaySheet({ visible, data, prefill, onResult }) {
  if (!visible || !data) return null;
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<script src="https://checkout.razorpay.com/v1/checkout.js"></script></head><body style="background:#0A1F44"><script>
function post(d){window.ReactNativeWebView.postMessage(JSON.stringify(d))}
var o={key:${safe(data.keyId)},amount:${Number(data.amount)},currency:'INR',name:'Califnco Water',description:'Order payment',order_id:${safe(data.orderId)},
prefill:${safe(prefill || {})},theme:{color:'#1E6FEB'},
handler:function(r){post({type:'success',orderId:r.razorpay_order_id,paymentId:r.razorpay_payment_id,signature:r.razorpay_signature})},
modal:{ondismiss:function(){post({type:'dismiss'})}}};
var rz=new Razorpay(o);rz.on('payment.failed',function(r){post({type:'failed',error:r.error&&r.error.description})});rz.open();
</script></body></html>`;
  return (
    <Modal visible animationType="slide" onRequestClose={() => onResult({ type: 'dismiss' })}>
      <WebView source={{ html, baseUrl: 'https://checkout.razorpay.com' }} originWhitelist={['*']} javaScriptEnabled domStorageEnabled
        onMessage={(e) => onResult(JSON.parse(e.nativeEvent.data))} startInLoadingState
        renderLoading={() => <ActivityIndicator style={{ position: 'absolute', top: '50%', alignSelf: 'center' }} size="large" color="#fff" />} />
    </Modal>
  );
}
