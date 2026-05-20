import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { API_BASE } from '../constants';

const SESSION_ID = 'sess_' + Date.now();

const DEMO_QUERIES = [
  { icon: '❄️', text: 'G-13 mein AC wala chahiye kal subah' },
  { icon: '⚡', text: 'F-10 mein bijli ka masla hai abhi' },
  { icon: '🔧', text: 'I need a plumber in I-8 today' },
  { icon: '📚', text: 'Bahria Phase 1 mein home tutor chahiye O-levels ke liye' },
];

export default function HomeScreen({ navigation }) {
  const [message, setMessage]               = useState('');
  const [loading, setLoading]               = useState(false);
  const [clarification, setClarification]   = useState(null);
  const [confidenceInfo, setConfidenceInfo] = useState(null);

  const submit = async (text) => {
    const msg = text || message;
    if (!msg.trim()) return;
    setLoading(true);
    setClarification(null);
    setConfidenceInfo(null);

    try {
      const res = await fetch(`${API_BASE}/api/request?skip_adk=true`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ message: msg, session_id: SESSION_ID, language_hint: 'auto' }),
      });
      const data = await res.json();

      if (data.status === 'clarification_needed') {
        setClarification(data.clarification_question);
      } else if (data.status === 'confirmed') {
        const conf = data.intent?.confidence;
        const lang = data.intent?.language;
        if (conf !== undefined && conf < 0.9) {
          setConfidenceInfo({ pct: Math.round(conf * 100), language: lang || 'unknown' });
          setTimeout(() => {
            setConfidenceInfo(null);
            navigation.navigate('BookingConfirmation', { result: data });
          }, 1500);
        } else {
          navigation.navigate('BookingConfirmation', { result: data });
        }
      } else if (data.status === 'no_providers') {
        Alert.alert('No Providers', data.message || 'No providers found in your area.');
      } else {
        Alert.alert('Response', JSON.stringify(data.status));
      }
    } catch (e) {
      Alert.alert('Connection Error', 'Backend not reachable. Check API_BASE in constants.js.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={s.container}
      contentContainerStyle={s.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* Hero */}
      <View style={s.hero}>
        <View style={s.heroAccentBar} />
        <Text style={s.heroTitle}>RozgaarAI</Text>
        <Text style={s.heroSubtitle}>AI Service Orchestrator for Pakistan</Text>
        <View style={s.heroBadge}>
          <Text style={s.heroBadgeText}>⚡ Google Antigravity + Gemini</Text>
        </View>
      </View>

      {/* Input */}
      <View style={s.inputShadow}>
        <TextInput
          style={s.input}
          placeholder="e.g. G-13 mein AC technician chahiye kal subah"
          placeholderTextColor="#999"
          value={message}
          onChangeText={setMessage}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          returnKeyType="send"
        />
      </View>

      {clarification ? (
        <View style={s.clarBox}>
          <Text style={s.clarLabel}>Clarification needed:</Text>
          <Text style={s.clarText}>{clarification}</Text>
        </View>
      ) : null}

      {confidenceInfo ? (
        <View style={s.confBar}>
          <Text style={s.confText}>
            🎯 Confidence: {confidenceInfo.pct}% — {confidenceInfo.language} detected
          </Text>
        </View>
      ) : null}

      <TouchableOpacity style={s.btn} onPress={() => submit()} disabled={!!loading}>
        {loading
          ? <ActivityIndicator color="#fff" size="small" />
          : <Text style={s.btnText}>🔍  Service Dhundho</Text>}
      </TouchableOpacity>

      <Text style={s.demoLabel}>Quick Demo Queries</Text>
      {DEMO_QUERIES.map((q, i) => (
        <TouchableOpacity
          key={i}
          style={s.demoChip}
          onPress={() => { setMessage(q.text); submit(q.text); }}
          disabled={!!loading}
          activeOpacity={0.7}
        >
          <Text style={s.demoIcon}>{q.icon}</Text>
          <Text style={s.demoText}>{q.text}</Text>
          <Text style={s.demoArrow}>›</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F8E9' },
  content:   { padding: 16, paddingBottom: 40 },

  // Hero
  hero: {
    backgroundColor: '#1B5E20',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    marginBottom: 20,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#1B5E20',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  heroAccentBar: {
    width: 48,
    height: 4,
    backgroundColor: '#69F0AE',
    borderRadius: 2,
    marginBottom: 16,
  },
  heroTitle:    { fontSize: 36, fontWeight: '900', color: '#fff', letterSpacing: 1.5 },
  heroSubtitle: { fontSize: 13, color: '#A5D6A7', marginTop: 8, textAlign: 'center', letterSpacing: 0.3 },
  heroBadge: {
    marginTop: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  heroBadgeText: { fontSize: 11, color: '#E8F5E9', fontWeight: '700', letterSpacing: 0.5 },

  // Input
  inputShadow: {
    shadowColor: '#2E7D32',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    fontSize: 15,
    color: '#222',
    elevation: 3,
    minHeight: 90,
    borderWidth: 1.5,
    borderColor: '#4CAF50',
  },

  clarBox: {
    backgroundColor: '#FFF8E1',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FFA000',
  },
  clarLabel: { fontSize: 11, fontWeight: 'bold', color: '#E65100', marginBottom: 4, textTransform: 'uppercase' },
  clarText:  { fontSize: 14, color: '#5D4037' },

  confBar: {
    backgroundColor: '#E3F2FD',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#1976D2',
  },
  confText: { fontSize: 13, color: '#0D47A1', fontWeight: '600' },

  btn: {
    backgroundColor: '#1B5E20',
    borderRadius: 12,
    padding: 17,
    alignItems: 'center',
    marginBottom: 24,
    elevation: 8,
    shadowColor: '#1B5E20',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold', letterSpacing: 0.5 },

  demoLabel: {
    fontSize: 11,
    color: '#888',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
  },
  demoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 13,
    marginBottom: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#DCEDC8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  demoIcon:  { fontSize: 22, marginRight: 10 },
  demoText:  { fontSize: 13, color: '#33691E', flex: 1, lineHeight: 18 },
  demoArrow: { fontSize: 20, color: '#A5D6A7', fontWeight: '300' },
});
