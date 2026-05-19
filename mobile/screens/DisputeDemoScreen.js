import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator,
} from 'react-native';
import { API_BASE } from '../constants';

const DISPUTE_TYPES = [
  {
    type:        'no_show',
    label:       '🚫  No Show',
    description: 'Provider did not arrive at the scheduled time',
    borderColor: '#B71C1C',
    bgColor:     '#FFEBEE',
  },
  {
    type:        'cancellation',
    label:       '❌  Cancellation',
    description: 'Provider cancelled the booking last minute',
    borderColor: '#E65100',
    bgColor:     '#FBE9E7',
  },
  {
    type:        'quality_complaint',
    label:       '👎  Quality Complaint',
    description: 'Work quality did not meet expectations',
    borderColor: '#F57F17',
    bgColor:     '#FFFDE7',
  },
  {
    type:        'price_disagreement',
    label:       '💸  Price Disagreement',
    description: 'Final price exceeded the agreed estimate',
    borderColor: '#1565C0',
    bgColor:     '#E3F2FD',
  },
];

const RESOLUTION_ICONS = {
  no_show:            '🔄',
  cancellation:       '🔁',
  quality_complaint:  '💰',
  price_disagreement: '📋',
};

export default function DisputeDemoScreen({ route }) {
  const bookingId = route.params?.booking_id || 'RZG-2026-DEMO';

  const [loading,  setLoading]  = useState(false);
  const [selected, setSelected] = useState(null);
  const [result,   setResult]   = useState(null);

  const submitDispute = async (dispute_type) => {
    setLoading(true);
    setSelected(dispute_type);
    setResult(null);

    try {
      const res = await fetch(`${API_BASE}/api/disputes`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          booking_id:  bookingId,
          dispute_type,
          description: `Demo: ${dispute_type} for booking ${bookingId}`,
        }),
      });
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setResult({ error: 'Backend unreachable. Check API_BASE in constants.js.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>
      <Text style={s.title}>Dispute Resolution Demo</Text>
      <Text style={s.bookingRef}>Booking: {bookingId}</Text>
      <Text style={s.intro}>
        This screen demonstrates RozgaarAI's automated dispute handling workflow.
        Tap a dispute type to invoke the resolution agent.
      </Text>

      <Text style={s.sectionLabel}>Select dispute type:</Text>

      {DISPUTE_TYPES.map(({ type, label, description, borderColor, bgColor }) => (
        <TouchableOpacity
          key={type}
          style={[
            s.disputeCard,
            { borderLeftColor: borderColor },
            selected === type && { backgroundColor: bgColor, borderColor },
          ]}
          onPress={() => submitDispute(type)}
          disabled={!!loading}
          activeOpacity={0.7}
        >
          <Text style={[s.disputeLabel, selected === type && { color: borderColor }]}>
            {label}
          </Text>
          <Text style={s.disputeDesc}>{description}</Text>
        </TouchableOpacity>
      ))}

      {loading && (
        <View style={s.loadingBox}>
          <ActivityIndicator color="#1B5E20" size="large" />
          <Text style={s.loadingText}>Agent resolving dispute…</Text>
        </View>
      )}

      {result && !loading && (
        <View style={s.resultCard}>
          {result.error ? (
            <Text style={s.errorText}>❌  {result.error}</Text>
          ) : (
            <>
              <View style={s.resultHeader}>
                <Text style={s.resultIcon}>
                  {RESOLUTION_ICONS[selected] || '✅'}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text style={s.resultTitle}>Dispute Resolved</Text>
                  <Text style={s.resultId}>{result.dispute_id}</Text>
                </View>
                <View style={s.resolvedBadge}>
                  <Text style={s.resolvedBadgeText}>RESOLVED</Text>
                </View>
              </View>

              <View style={s.divider} />

              <Text style={s.fieldLabel}>Resolution:</Text>
              <View style={s.resolutionBox}>
                <Text style={s.resolutionText}>{result.resolution}</Text>
              </View>

              <View style={s.divider} />

              <Text style={s.fieldLabel}>Next Action:</Text>
              <Text style={s.nextAction}>→ {result.next_action}</Text>

              <View style={[
                s.statusBadge,
                { backgroundColor: result.status === 'resolved' ? '#E8F5E9' : '#FFF9C4' },
              ]}>
                <Text style={s.statusText}>
                  Status: {(result.status || '').toUpperCase()}
                </Text>
              </View>
            </>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container:  { flex: 1, backgroundColor: '#F1F8E9' },
  content:    { padding: 16, paddingBottom: 40 },
  title:      { fontSize: 20, fontWeight: 'bold', color: '#1B5E20', marginBottom: 4 },
  bookingRef: { fontSize: 12, color: '#888', marginBottom: 10, letterSpacing: 0.5 },
  intro:      { fontSize: 13, color: '#666', lineHeight: 20, marginBottom: 20 },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: '#888', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.8 },

  disputeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderLeftWidth: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  disputeLabel: { fontSize: 15, fontWeight: '700', color: '#333', marginBottom: 3 },
  disputeDesc:  { fontSize: 13, color: '#888' },

  loadingBox:   { alignItems: 'center', paddingVertical: 30 },
  loadingText:  { marginTop: 12, fontSize: 14, color: '#555' },

  resultCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 18,
    marginTop: 14,
    elevation: 5,
    borderLeftWidth: 5,
    borderLeftColor: '#4CAF50',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  resultHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  resultIcon:   { fontSize: 28, marginRight: 10 },
  resultTitle:  { fontSize: 17, fontWeight: 'bold', color: '#1B5E20' },
  resultId:     { fontSize: 11, color: '#aaa', marginTop: 2, letterSpacing: 0.5 },

  resolvedBadge: {
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  resolvedBadgeText: { fontSize: 10, color: '#2E7D32', fontWeight: '900', letterSpacing: 0.5 },

  divider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 12 },
  fieldLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#4CAF50',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  resolutionBox: {
    backgroundColor: '#F1F8E9',
    borderRadius: 8,
    padding: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#4CAF50',
  },
  resolutionText: { fontSize: 14, color: '#333', lineHeight: 22 },
  nextAction:     { fontSize: 14, color: '#555', fontStyle: 'italic', lineHeight: 20 },
  statusBadge:    { marginTop: 14, borderRadius: 8, padding: 10, alignItems: 'center' },
  statusText:     { fontSize: 13, fontWeight: 'bold', color: '#2E7D32' },
  errorText:      { fontSize: 14, color: '#C62828', lineHeight: 20 },
});
