import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  Animated, SafeAreaView,
} from 'react-native';

const STEPS = [
  { key: 'received',  icon: '📥', label: 'Request Received',   subtitle: (r) => `"${(r?.intent?.service_type || 'Service')} in ${r?.intent?.area || 'your area'}"` },
  { key: 'ai',        icon: '🤖', label: 'AI Processing',      subtitle: (r) => `${r?.intent?.service_type || 'Request'} analyzed — ${r?.intent?.language || 'multilingual'} detected` },
  { key: 'assigned',  icon: '👷', label: 'Provider Assigned',  subtitle: (r) => `${r?.booking?.provider?.name || '—'} · ⭐ ${r?.booking?.provider?.rating || '—'}/5` },
  { key: 'confirmed', icon: '✅', label: 'Booking Confirmed',  subtitle: (r) => `${r?.booking?.booking_id || '—'} · PKR ${r?.booking?.estimated_price_min || 0}–${r?.booking?.estimated_price_max || 0}` },
];

function StepRow({ step, result, visible, isLast }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(anim, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View style={[s.stepRow, { opacity: anim, transform: [{ scale: anim }] }]}>
      <View style={s.stepLeft}>
        <View style={s.stepDot}>
          <Text style={s.stepDotIcon}>{step.icon}</Text>
        </View>
        {!isLast && <View style={s.stepLine} />}
      </View>
      <View style={s.stepContent}>
        <Text style={s.stepLabel}>{step.label}</Text>
        <Text style={s.stepSub}>{step.subtitle(result)}</Text>
      </View>
    </Animated.View>
  );
}

export default function BookingStatusScreen({ route, navigation }) {
  const result  = route.params?.result || {};
  const booking = result.booking || {};
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    STEPS.forEach((_, i) => {
      setTimeout(() => setVisibleCount(c => Math.max(c, i + 1)), i * 400 + 300);
    });
  }, []);

  const dateStr = booking.scheduled_at
    ? booking.scheduled_at.replace('T', ' ').slice(0, 16)
    : '—';

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.content}>

        <View style={s.header}>
          <Text style={s.headerIcon}>✅</Text>
          <Text style={s.headerTitle}>Booking Confirmed</Text>
          <Text style={s.bookingId}>{booking.booking_id || 'Processing...'}</Text>
        </View>

        <View style={s.stepsCard}>
          {STEPS.map((step, i) => (
            <StepRow
              key={step.key}
              step={step}
              result={result}
              visible={visibleCount > i}
              isLast={i === STEPS.length - 1}
            />
          ))}
        </View>

        {visibleCount >= 4 && (
          <>
            <View style={s.detailCard}>
              <Text style={s.cardTitle}>PROVIDER</Text>
              <Text style={s.provName}>{booking.provider?.name || '—'}</Text>
              <View style={s.detailRow}>
                <Text style={s.detailLabel}>📍 Area</Text>
                <Text style={s.detailValue}>{booking.provider?.area || booking.user_location || '—'}</Text>
              </View>
              <View style={s.detailRow}>
                <Text style={s.detailLabel}>⭐ Rating</Text>
                <Text style={s.detailValue}>{booking.provider?.rating || '—'}/5</Text>
              </View>
              <View style={s.detailRow}>
                <Text style={s.detailLabel}>🕐 Time</Text>
                <Text style={s.detailValue}>{dateStr}</Text>
              </View>
            </View>

            <View style={s.priceCard}>
              <Text style={s.cardTitle}>ESTIMATED PRICE</Text>
              <Text style={s.priceRange}>
                PKR {(booking.estimated_price_min || 0).toLocaleString()} – {(booking.estimated_price_max || 0).toLocaleString()}
              </Text>
              <Text style={s.priceSub}>Final price confirmed on arrival</Text>
            </View>
          </>
        )}

        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Text style={s.backBtnText}>← Back to Home</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: '#F8FAF8' },
  content:     { padding: 20, paddingBottom: 48 },

  header:      { backgroundColor: '#1B5E20', borderRadius: 20, padding: 28,
                 alignItems: 'center', marginBottom: 20, elevation: 6,
                 shadowColor: '#1B5E20', shadowOffset: { width: 0, height: 6 },
                 shadowOpacity: 0.35, shadowRadius: 10 },
  headerIcon:  { fontSize: 44, marginBottom: 8 },
  headerTitle: { fontSize: 22, fontWeight: '900', color: '#fff', marginBottom: 6 },
  bookingId:   { fontSize: 13, color: '#A5D6A7', letterSpacing: 1.5, fontWeight: '700' },

  stepsCard:   { backgroundColor: '#fff', borderRadius: 16, padding: 20,
                 marginBottom: 16, elevation: 4,
                 shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
                 shadowOpacity: 0.06, shadowRadius: 6 },

  stepRow:     { flexDirection: 'row', marginBottom: 4 },
  stepLeft:    { alignItems: 'center', width: 44 },
  stepDot:     { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E8F5E9',
                 justifyContent: 'center', alignItems: 'center', marginBottom: 2 },
  stepDotIcon: { fontSize: 18 },
  stepLine:    { width: 2, flex: 1, backgroundColor: '#C8E6C9', marginVertical: 2, minHeight: 16 },
  stepContent: { flex: 1, paddingLeft: 12, paddingBottom: 16, justifyContent: 'center' },
  stepLabel:   { fontSize: 15, fontWeight: '700', color: '#1A1A1A', marginBottom: 2 },
  stepSub:     { fontSize: 12, color: '#666', lineHeight: 17 },

  detailCard:  { backgroundColor: '#fff', borderRadius: 16, padding: 18,
                 marginBottom: 12, elevation: 4,
                 shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
                 shadowOpacity: 0.06, shadowRadius: 6 },
  cardTitle:   { fontSize: 11, fontWeight: '900', color: '#4CAF50', textTransform: 'uppercase',
                 letterSpacing: 1.2, marginBottom: 10 },
  provName:    { fontSize: 18, fontWeight: '800', color: '#1B5E20', marginBottom: 12 },
  detailRow:   { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  detailLabel: { fontSize: 13, color: '#666' },
  detailValue: { fontSize: 13, fontWeight: '600', color: '#1A1A1A' },

  priceCard:   { backgroundColor: '#1B5E20', borderRadius: 16, padding: 20,
                 marginBottom: 20, elevation: 4, alignItems: 'center' },
  priceRange:  { fontSize: 28, fontWeight: '900', color: '#fff', marginBottom: 6 },
  priceSub:    { fontSize: 12, color: '#A5D6A7' },

  backBtn:     { backgroundColor: '#fff', borderRadius: 12, padding: 16,
                 alignItems: 'center', borderWidth: 1.5, borderColor: '#4CAF50', elevation: 2 },
  backBtnText: { color: '#1B5E20', fontWeight: '700', fontSize: 15 },
});
