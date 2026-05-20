import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, SafeAreaView, Alert, Animated,
} from 'react-native';
import { API_BASE } from '../constants';
import { addBooking } from '../bookingsStore';

const SESSION_ID = 'sess_' + Date.now();

const SERVICES = [
  { icon: '❄️', label: 'AC Repair',    query: 'G-13 mein AC technician chahiye kal subah' },
  { icon: '⚡', label: 'Electrician',  query: 'F-10 mein bijli ka masla hai abhi' },
  { icon: '🔧', label: 'Plumber',      query: 'I-8 mein plumber chahiye aaj' },
  { icon: '📚', label: 'Tutor',        query: 'Bahria Phase 1 mein home tutor chahiye O-levels' },
  { icon: '🎨', label: 'Painter',      query: 'F-7 mein painter chahiye is weekend' },
  { icon: '🧹', label: 'Cleaner',      query: 'G-9 mein house cleaning chahiye kal' },
];

export default function UserDashboardScreen({ navigation, user }) {
  const [message,       setMessage]       = useState('');
  const [loading,       setLoading]       = useState(false);
  const [clarification, setClarification] = useState(null);
  const [noProvider,    setNoProvider]    = useState(null);
  const [confidence,    setConfidence]    = useState(null);
  const btnScale = useRef(new Animated.Value(1)).current;

  const clearFeedback = () => {
    setClarification(null);
    setNoProvider(null);
    setConfidence(null);
  };

  const animateBtn = () => {
    Animated.sequence([
      Animated.timing(btnScale, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.spring(btnScale,  { toValue: 1,    friction: 4,  useNativeDriver: true }),
    ]).start();
  };

  const submit = async (text) => {
    const msg = (text || message).trim();
    if (!msg) {
      Alert.alert('Request kya hai?', 'Pehle apni service request type karein.');
      return;
    }
    clearFeedback();
    animateBtn();
    setLoading(true);

    try {
      const res  = await fetch(`${API_BASE}/api/request?skip_adk=true`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ message: msg, session_id: SESSION_ID, language_hint: 'auto' }),
      });
      const data = await res.json();

      if (data.status === 'confirmed') {
        addBooking(data);
        const conf = data.intent?.confidence;
        if (conf !== undefined && conf < 0.9) {
          setConfidence({ pct: Math.round(conf * 100), lang: data.intent?.language || 'auto' });
          setTimeout(() => {
            setConfidence(null);
            navigation.navigate('BookingConfirmation', { result: data });
          }, 1000);
        } else {
          navigation.navigate('BookingConfirmation', { result: data });
        }
      } else if (data.status === 'clarification_needed') {
        setClarification(data.clarification_question || 'Please be more specific.');
      } else if (data.status === 'no_providers') {
        setNoProvider(data.message || 'No providers found in your area. Try a nearby sector.');
      } else {
        Alert.alert('Error', data.message || 'Something went wrong. Please try again.');
      }
    } catch {
      Alert.alert('Connection Error', `Cannot reach server.\nCheck: ${API_BASE}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView
        style={s.container}
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={s.hero}>
          <View style={s.heroBadge}>
            <Text style={s.heroBadgeText}>⚡ Google Antigravity · Gemini 2.5 Flash</Text>
          </View>
          <Text style={s.heroTitle}>Book Any Service,{'\n'}Instantly.</Text>
          <Text style={s.heroSub}>
            Urdu · Roman Urdu · English — AI understands all
          </Text>
        </View>

        {/* Quick chips */}
        <Text style={s.sectionLabel}>Quick Select</Text>
        <View style={s.grid}>
          {SERVICES.map((svc, i) => (
            <TouchableOpacity
              key={i}
              style={s.chip}
              onPress={() => { setMessage(svc.query); clearFeedback(); }}
              activeOpacity={0.7}
            >
              <Text style={s.chipIcon}>{svc.icon}</Text>
              <Text style={s.chipLabel}>{svc.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Input */}
        <Text style={s.sectionLabel}>Describe Your Request</Text>
        <View style={s.inputWrap}>
          <TextInput
            style={s.input}
            placeholder={'e.g. "G-13 mein AC wala chahiye kal subah"\nor "Electrician needed in F-10 today"'}
            placeholderTextColor="#9E9E9E"
            value={message}
            onChangeText={(t) => { setMessage(t); clearFeedback(); }}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        {/* Feedback cards */}
        {clarification && (
          <View style={s.clarBox}>
            <Text style={s.clarTitle}>🤔  Thoda aur batao:</Text>
            <Text style={s.clarText}>{clarification}</Text>
          </View>
        )}

        {noProvider && (
          <View style={s.alertBox}>
            <Text style={s.alertText}>📍  {noProvider}</Text>
          </View>
        )}

        {confidence && (
          <View style={s.confBox}>
            <Text style={s.confText}>
              🎯  {confidence.pct}% confidence · {confidence.lang} · AI confirming…
            </Text>
          </View>
        )}

        {/* Submit */}
        <Animated.View style={{ transform: [{ scale: btnScale }] }}>
          <TouchableOpacity
            style={[s.btn, loading && s.btnDisabled]}
            onPress={() => submit()}
            disabled={loading}
            activeOpacity={0.9}
          >
            {loading
              ? (
                <View style={s.btnInner}>
                  <ActivityIndicator color="#fff" size="small" />
                  <Text style={[s.btnText, { marginLeft: 10 }]}>AI Pipeline Running…</Text>
                </View>
              )
              : <Text style={s.btnText}>Find Best Provider  →</Text>
            }
          </TouchableOpacity>
        </Animated.View>

        {/* Footer */}
        <View style={s.footer}>
          <Text style={s.footerLine}>🤖  11-step agentic pipeline</Text>
          <Text style={s.footerLine}>📍  Geo-matched · ⭐ 8-factor ranked · 💬 Multilingual</Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const GREEN   = '#1B5E20';
const GREEN2  = '#2E7D32';
const GOLD    = '#F9A825';
const BG      = '#F4F6F4';
const WHITE   = '#FFFFFF';
const TEXT    = '#1A1A1A';
const MUTED   = '#757575';

const s = StyleSheet.create({
  safe:      { flex: 1, backgroundColor: BG },
  container: { flex: 1 },
  content:   { padding: 20, paddingBottom: 48 },

  /* Hero */
  hero: {
    backgroundColor: GREEN,
    borderRadius: 20,
    padding: 24,
    marginBottom: 28,
    elevation: 6,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },
  heroBadge: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    alignSelf: 'flex-start',
    marginBottom: 14,
  },
  heroBadgeText: { color: '#A5D6A7', fontSize: 11, fontWeight: '700', letterSpacing: 0.4 },
  heroTitle:     { fontSize: 26, fontWeight: '900', color: WHITE, lineHeight: 34, marginBottom: 8 },
  heroSub:       { fontSize: 13, color: '#C8E6C9', fontWeight: '500', letterSpacing: 0.2 },

  /* Section labels */
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: MUTED,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 12,
    marginTop: 4,
  },

  /* Chips — 2 per row */
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  chip: {
    width: '47%',
    backgroundColor: WHITE,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E8F5E9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  chipIcon:  { fontSize: 24, marginRight: 10 },
  chipLabel: { fontSize: 13, fontWeight: '700', color: TEXT, flex: 1 },

  /* Input */
  inputWrap: { marginBottom: 14 },
  input: {
    backgroundColor: WHITE,
    borderRadius: 16,
    padding: 16,
    fontSize: 15,
    color: TEXT,
    elevation: 2,
    minHeight: 96,
    borderWidth: 2,
    borderColor: GREEN2,
    lineHeight: 22,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },

  /* Feedback boxes */
  clarBox: {
    backgroundColor: '#FFF8E1',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: GOLD,
    elevation: 1,
  },
  clarTitle: { fontSize: 12, fontWeight: '800', color: '#E65100', marginBottom: 4 },
  clarText:  { fontSize: 14, color: '#5D4037', lineHeight: 20 },

  alertBox: {
    backgroundColor: '#FBE9E7',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#E53935',
    elevation: 1,
  },
  alertText: { fontSize: 13, color: '#B71C1C', lineHeight: 18 },

  confBox: {
    backgroundColor: '#E8F5E9',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: GREEN2,
  },
  confText: { fontSize: 13, color: GREEN, fontWeight: '700' },

  /* Button */
  btn: {
    backgroundColor: GREEN,
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: 'center',
    elevation: 8,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    marginBottom: 20,
  },
  btnDisabled: { opacity: 0.65 },
  btnInner:    { flexDirection: 'row', alignItems: 'center' },
  btnText:     { color: WHITE, fontSize: 16, fontWeight: '800', letterSpacing: 0.4 },

  /* Footer */
  footer: {
    backgroundColor: WHITE,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8F5E9',
    gap: 4,
  },
  footerLine: { fontSize: 11, color: GREEN2, fontWeight: '600', letterSpacing: 0.2 },
});
