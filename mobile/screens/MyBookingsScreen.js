import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  RefreshControl, SafeAreaView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getBookings } from '../bookingsStore';

export default function MyBookingsScreen({ user, navigation }) {
  const [bookings,   setBookings]   = useState([]);
  const [expanded,   setExpanded]   = useState({});
  const [refreshing, setRefreshing] = useState(false);

  const load = () => setBookings(getBookings());

  useFocusEffect(useCallback(() => { load(); }, []));

  const onRefresh = () => { setRefreshing(true); load(); setTimeout(() => setRefreshing(false), 500); };

  const toggle = (id) => setExpanded(e => ({ ...e, [id]: !e[id] }));

  if (bookings.length === 0) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.emptyWrap}>
          <Text style={s.emptyIcon}>📋</Text>
          <Text style={s.emptyTitle}>No bookings yet</Text>
          <Text style={s.emptySub}>Book your first service from the Book tab!</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView style={s.container} contentContainerStyle={s.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#1B5E20']} />}>

        <Text style={s.countLabel}>{bookings.length} booking{bookings.length !== 1 ? 's' : ''}</Text>

        {bookings.map((b, i) => (
          <TouchableOpacity key={i} style={s.card} onPress={() => toggle(b.id)} activeOpacity={0.85}>
            <View style={s.cardTop}>
              <View style={{ flex: 1 }}>
                <Text style={s.bookingId}>{b.id}</Text>
                <Text style={s.service}>{b.service_type} · {b.area}</Text>
              </View>
              <View style={s.statusBadge}>
                <Text style={s.statusText}>{(b.status || 'confirmed').toUpperCase()}</Text>
              </View>
            </View>

            <View style={s.cardMid}>
              <Text style={s.providerName}>👷 {b.provider_name}</Text>
              {b.provider_rating && (
                <Text style={s.rating}>⭐ {b.provider_rating}/5</Text>
              )}
            </View>

            <View style={s.cardBottom}>
              <Text style={s.price}>
                PKR {(b.price_min || 0).toLocaleString()} – {(b.price_max || 0).toLocaleString()}
              </Text>
              <Text style={s.time}>{b.scheduled_at?.replace('T', ' ').slice(0, 16) || b.timestamp?.slice(0, 16)}</Text>
            </View>

            {expanded[b.id] && b.result && (
              <View style={s.expandedSection}>
                <View style={s.expandRow}>
                  <Text style={s.expandLabel}>Complexity</Text>
                  <Text style={s.expandVal}>{b.result.booking?.complexity || '—'}</Text>
                </View>
                <View style={s.expandRow}>
                  <Text style={s.expandLabel}>Language</Text>
                  <Text style={s.expandVal}>{b.result.intent?.language || '—'}</Text>
                </View>
                <View style={s.expandRow}>
                  <Text style={s.expandLabel}>Confidence</Text>
                  <Text style={s.expandVal}>{b.result.intent?.confidence ? Math.round(b.result.intent.confidence * 100) + '%' : '—'}</Text>
                </View>
                <View style={s.expandRow}>
                  <Text style={s.expandLabel}>Providers Found</Text>
                  <Text style={s.expandVal}>{b.result.scored_providers?.length || '—'}</Text>
                </View>
                <View style={s.expandRow}>
                  <Text style={s.expandLabel}>Agent Steps</Text>
                  <Text style={s.expandVal}>{b.result.agent_steps?.length || '—'}</Text>
                </View>
                {navigation && (
                  <TouchableOpacity
                    style={s.detailBtn}
                    onPress={() => navigation.navigate('BookingConfirmation', { result: b.result })}
                    activeOpacity={0.8}
                  >
                    <Text style={s.detailBtnText}>🔍  View Full Details & Agent Trace</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            <Text style={s.expandHint}>{expanded[b.id] ? '▲ Less' : '▼ Details'}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: '#F8FAF8' },
  container:   { flex: 1 },
  content:     { padding: 16, paddingBottom: 40 },

  emptyWrap:   { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon:   { fontSize: 60, marginBottom: 16 },
  emptyTitle:  { fontSize: 20, fontWeight: '800', color: '#1A1A1A', marginBottom: 8 },
  emptySub:    { fontSize: 14, color: '#666', textAlign: 'center', lineHeight: 20 },

  countLabel:  { fontSize: 12, fontWeight: '700', color: '#999', textTransform: 'uppercase',
                 letterSpacing: 0.8, marginBottom: 12 },

  card:        { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12,
                 elevation: 4, borderLeftWidth: 4, borderLeftColor: '#4CAF50',
                 shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
                 shadowOpacity: 0.07, shadowRadius: 6 },
  cardTop:     { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  bookingId:   { fontSize: 14, fontWeight: '900', color: '#1B5E20', fontVariant: ['tabular-nums'] },
  service:     { fontSize: 13, color: '#666', marginTop: 2 },

  statusBadge: { backgroundColor: '#E8F5E9', borderRadius: 8, paddingHorizontal: 10,
                 paddingVertical: 4, borderWidth: 1, borderColor: '#4CAF50' },
  statusText:  { fontSize: 10, fontWeight: '900', color: '#1B5E20', letterSpacing: 0.5 },

  cardMid:     { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  providerName:{ fontSize: 14, fontWeight: '700', color: '#1A1A1A' },
  rating:      { fontSize: 13, color: '#FF9800', fontWeight: '700' },

  cardBottom:  { flexDirection: 'row', justifyContent: 'space-between' },
  price:       { fontSize: 14, fontWeight: '800', color: '#1B5E20' },
  time:        { fontSize: 11, color: '#999' },

  expandedSection: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  expandRow:   { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  expandLabel: { fontSize: 12, color: '#999' },
  expandVal:   { fontSize: 12, fontWeight: '700', color: '#333' },

  expandHint:  { marginTop: 8, textAlign: 'center', fontSize: 11, color: '#4CAF50', fontWeight: '600' },

  detailBtn:    { backgroundColor: '#1B5E20', borderRadius: 10, padding: 12,
                  alignItems: 'center', marginTop: 10 },
  detailBtnText:{ color: '#fff', fontSize: 13, fontWeight: '700' },
});
