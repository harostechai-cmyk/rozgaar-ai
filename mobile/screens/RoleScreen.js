import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';

export default function RoleScreen({ onSelectUser, onSelectProvider }) {
  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <Text style={s.logo}>R</Text>
        <Text style={s.title}>RozgaarAI</Text>
        <Text style={s.subtitle}>Who are you today?</Text>
      </View>

      <View style={s.cards}>
        <TouchableOpacity style={[s.card, s.userCard]} onPress={onSelectUser} activeOpacity={0.85}>
          <Text style={s.cardIcon}>🔍</Text>
          <Text style={s.cardTitle}>I need a service</Text>
          <Text style={s.cardSubtitle}>Find electricians, plumbers,{'\n'}AC technicians & more</Text>
          <View style={[s.cardBtn, s.userBtn]}>
            <Text style={s.cardBtnText}>User Dashboard →</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={[s.card, s.provCard]} onPress={onSelectProvider} activeOpacity={0.85}>
          <Text style={s.cardIcon}>🔧</Text>
          <Text style={[s.cardTitle, { color: '#fff' }]}>I provide services</Text>
          <Text style={[s.cardSubtitle, { color: '#B0BEC5' }]}>View bookings, manage{'\n'}your schedule & earnings</Text>
          <View style={[s.cardBtn, s.provBtn]}>
            <Text style={s.cardBtnText}>Provider Dashboard →</Text>
          </View>
        </TouchableOpacity>
      </View>

      <Text style={s.footer}>⚡ Powered by Google Antigravity + Gemini 2.5 Flash</Text>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#F1F8E9', paddingHorizontal: 20 },
  header:       { alignItems: 'center', paddingTop: 48, paddingBottom: 32 },
  logo:         { fontSize: 40, fontWeight: '900', color: '#1B5E20' },
  title:        { fontSize: 28, fontWeight: '800', color: '#1B5E20', marginTop: 4 },
  subtitle:     { fontSize: 15, color: '#555', marginTop: 6 },
  cards:        { gap: 16 },
  card:         { borderRadius: 16, padding: 24, elevation: 4 },
  userCard:     { backgroundColor: '#fff', borderTopWidth: 4, borderTopColor: '#1B5E20' },
  provCard:     { backgroundColor: '#263238' },
  cardIcon:     { fontSize: 36, marginBottom: 12 },
  cardTitle:    { fontSize: 20, fontWeight: '700', color: '#1B5E20', marginBottom: 6 },
  cardSubtitle: { fontSize: 13, color: '#666', lineHeight: 20, marginBottom: 20 },
  cardBtn:      { borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  userBtn:      { backgroundColor: '#1B5E20' },
  provBtn:      { backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)' },
  cardBtnText:  { color: '#fff', fontWeight: '700', fontSize: 15 },
  footer:       { textAlign: 'center', color: '#888', fontSize: 11, marginTop: 30, paddingBottom: 20 },
});
