import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Animated,
} from 'react-native';

function InfoRow({ icon, label, value }) {
  return (
    <View style={s.row}>
      <Text style={s.rowIcon}>{icon}</Text>
      <Text style={s.rowLabel}>{label}</Text>
      <Text style={s.rowValue}>{value}</Text>
    </View>
  );
}

function Card({ title, children }) {
  return (
    <View style={s.card}>
      <Text style={s.cardTitle}>{title}</Text>
      {children}
    </View>
  );
}

export default function BookingConfirmationScreen({ route, navigation }) {
  const result      = route.params?.result || {};
  const booking     = result.booking || {};
  const price       = result.price_breakdown || {};
  const intent      = result.intent || {};
  const steps       = result.agent_steps || [];
  const provider    = booking.provider || {};
  const topProvider = result.scored_providers?.[0] || {};

  const [confirmed, setConfirmed] = useState(false);

  const pulseAnim   = useRef(new Animated.Value(1)).current;
  const confirmAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.97, duration: 600, useNativeDriver: true }),
      ])
    );
    pulseLoop.start();

    const timer = setTimeout(() => {
      pulseLoop.stop();
      setConfirmed(true);
      Animated.spring(confirmAnim, {
        toValue: 1,
        friction: 5,
        tension: 90,
        useNativeDriver: true,
      }).start();
    }, 1500);

    return () => {
      clearTimeout(timer);
      pulseLoop.stop();
    };
  }, []);

  const dateStr     = booking.scheduled_at
    ? booking.scheduled_at.replace('T', ' ').slice(0, 16)
    : '—';
  const isVerified  = !!(topProvider.verified);
  const adkUsed     = !!(result.adk_used || result.source === 'google_adk');
  const reasoning   = result.gemini_reasoning || result.reasoning || topProvider.rank_explanation || null;

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>

      {/* Banner — pulsing pending → spring confirmed */}
      {!confirmed ? (
        <Animated.View style={[s.bannerPending, { transform: [{ scale: pulseAnim }] }]}>
          <Text style={s.bannerIcon}>⏳</Text>
          <Text style={s.bannerTextPending}>Confirming Booking…</Text>
          <Text style={s.bannerSubPending}>AI pipeline processing your request</Text>
        </Animated.View>
      ) : (
        <Animated.View style={[s.banner, { transform: [{ scale: confirmAnim }] }]}>
          <Text style={s.bannerIcon}>✅</Text>
          <Text style={s.bannerText}>Booking Confirmed!</Text>
          <Text style={s.bookingId}>{booking.booking_id}</Text>
        </Animated.View>
      )}

      {/* Provider */}
      <Card title="PROVIDER">
        <View style={s.providerHeader}>
          <Text style={s.providerName}>{provider.name || '—'}</Text>
          {isVerified ? (
            <View style={s.verifiedBadge}>
              <Text style={s.verifiedText}>✓ Verified</Text>
            </View>
          ) : null}
        </View>
        {topProvider.rank_explanation ? (
          <Text style={s.rankExplanation}>
            Selected because: {topProvider.rank_explanation}
          </Text>
        ) : null}
        <InfoRow icon="📍" label="Area"    value={provider.area || '—'} />
        <InfoRow icon="⭐" label="Rating"  value={`${provider.rating || '—'}/5`} />
        <InfoRow icon="📞" label="Contact" value={provider.contact || '+92-3XX-XXXXXXX'} />
      </Card>

      {/* Service details */}
      <Card title="SERVICE DETAILS">
        <InfoRow icon="🔧" label="Service"    value={booking.service_type || '—'} />
        <InfoRow icon="📊" label="Complexity" value={booking.complexity || '—'} />
        <InfoRow icon="🕐" label="Scheduled"  value={dateStr} />
        <InfoRow icon="🌐" label="Language"   value={intent.language || '—'} />
      </Card>

      {/* Price */}
      <Card title="ESTIMATED PRICE">
        <Text style={s.priceRange}>
          PKR {(booking.estimated_price_min || 0).toLocaleString()}
          {' – '}
          {(booking.estimated_price_max || 0).toLocaleString()}
        </Text>
        <InfoRow icon="⚡" label="Urgency"    value={`+${price.urgency_surcharge_pct || 0}%`} />
        <InfoRow icon="🔩" label="Complexity" value={`×${price.complexity_multiplier || 1}`} />
        <InfoRow icon="💳" label="Currency"   value={price.currency || 'PKR'} />
        {price.breakdown_text ? (
          <Text style={s.breakdownText}>{price.breakdown_text}</Text>
        ) : null}
      </Card>

      {/* Gemini AI Reasoning */}
      {reasoning ? (
        <Card title={adkUsed ? '🤖 GEMINI REASONING  (Google Antigravity)' : '🤖 AI REASONING'}>
          <Text style={s.reasonText}>{reasoning}</Text>
          {adkUsed && (
            <View style={s.adkBadge}>
              <Text style={s.adkBadgeText}>⚡ Powered by Google ADK · gemini-2.5-flash</Text>
            </View>
          )}
        </Card>
      ) : null}

      {/* Scored providers */}
      {!!(result.scored_providers?.length > 0) && (
        <Card title="TOP MATCHED PROVIDERS">
          {result.scored_providers.map((p, i) => (
            <View key={i} style={[s.provRow, i === 0 ? s.provRowTop : null]}>
              <Text style={s.provRank}>#{i + 1}</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.provName}>{String(p.name || '—')}</Text>
                <Text style={s.provMeta}>
                  {String(p.distance_km ?? '?')} km · ⭐ {String(p.rating ?? '?')} · Score {String(p.total_score ?? '?')}
                </Text>
              </View>
            </View>
          ))}
        </Card>
      )}

      {/* Action buttons */}
      <TouchableOpacity
        style={[s.btn, { backgroundColor: '#1565C0' }]}
        onPress={() => navigation.navigate('Flow', { result: route.params?.result })}
      >
        <Text style={s.btnText}>🔀  View Message Journey</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={s.btn}
        onPress={() => navigation.navigate('AgentTrace', { steps })}
      >
        <Text style={s.btnText}>🔍  View Agent Trace  ({steps.length} steps)</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[s.btn, s.btnRate]}
        onPress={() => navigation.navigate('Feedback', { booking_id: booking.booking_id, provider_id: topProvider.provider_id || '' })}
      >
        <Text style={s.btnText}>⭐  Rate Service</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[s.btn, s.btnDispute]}
        onPress={() => navigation.navigate('DisputeDemo', { booking_id: booking.booking_id })}
      >
        <Text style={s.btnText}>⚠️  Simulate Dispute</Text>
      </TouchableOpacity>

      {/* Footer badge */}
      <View style={s.footer}>
        <Text style={s.footerText}>⚡ Powered by Google Antigravity</Text>
      </View>

    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F8E9' },
  content:   { padding: 16, paddingBottom: 40 },

  bannerPending: {
    backgroundColor: '#757575',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 5,
  },
  bannerTextPending: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  bannerSubPending:  { fontSize: 13, color: '#E0E0E0', letterSpacing: 0.5 },

  banner: {
    backgroundColor: '#1B5E20',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 6,
    shadowColor: '#1B5E20',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  bannerIcon: { fontSize: 42, marginBottom: 6 },
  bannerText: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  bookingId:  { fontSize: 13, color: '#A5D6A7', letterSpacing: 1.2 },

  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#4CAF50',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 12,
  },

  providerHeader:  { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  providerName:    { fontSize: 18, fontWeight: 'bold', color: '#1B5E20', flex: 1 },
  verifiedBadge: {
    backgroundColor: '#E8F5E9',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  verifiedText:    { fontSize: 11, color: '#2E7D32', fontWeight: '700' },
  rankExplanation: { fontSize: 12, color: '#555', fontStyle: 'italic', marginBottom: 10, lineHeight: 18 },

  row:      { flexDirection: 'row', alignItems: 'center', marginBottom: 7 },
  rowIcon:  { fontSize: 15, width: 22 },
  rowLabel: { fontSize: 13, color: '#888', width: 80 },
  rowValue: { fontSize: 14, color: '#333', flex: 1 },

  priceRange:    { fontSize: 28, fontWeight: 'bold', color: '#1B5E20', marginBottom: 10 },
  breakdownText: { fontSize: 12, color: '#666', fontStyle: 'italic', marginTop: 8, lineHeight: 18 },

  reasonText: { fontSize: 14, color: '#2E3A2E', lineHeight: 22, fontStyle: 'italic' },
  adkBadge: {
    marginTop: 12,
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#4CAF50',
    alignSelf: 'flex-start',
  },
  adkBadgeText: { fontSize: 10, color: '#1B5E20', fontWeight: '800', letterSpacing: 0.4 },

  provRow:    { flexDirection: 'row', alignItems: 'center', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: '#F5F5F5' },
  provRowTop: { backgroundColor: '#F1F8E9', borderRadius: 8, paddingHorizontal: 8 },
  provRank:   { fontSize: 16, fontWeight: 'bold', color: '#4CAF50', width: 28 },
  provName:   { fontSize: 14, fontWeight: '600', color: '#333' },
  provMeta:   { fontSize: 12, color: '#888' },

  btn: {
    backgroundColor: '#1B5E20',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 10,
    elevation: 4,
    shadowColor: '#1B5E20',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  btnRate:    { backgroundColor: '#F57F17' },
  btnDispute: { backgroundColor: '#BF360C' },
  btnText:    { color: '#fff', fontSize: 15, fontWeight: '700' },

  footer: {
    alignItems: 'center',
    marginTop: 8,
    padding: 12,
    backgroundColor: '#E8F5E9',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  footerText: { fontSize: 12, color: '#2E7D32', fontWeight: '700', letterSpacing: 0.5 },
});
