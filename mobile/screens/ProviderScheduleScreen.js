import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator,
  RefreshControl, SafeAreaView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { API_BASE } from '../constants';

export default function ProviderScheduleScreen({ user }) {
  const [bookings,   setBookings]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const providerName = user?.name || '';

  const load = async () => {
    try {
      const res  = await fetch(`${API_BASE}/api/providers`);
      const json = await res.json();
      const all  = json.providers || [];
      const me   = all.find(p =>
        providerName && p.name.toLowerCase().includes(providerName.toLowerCase())
      );

      if (!me) { setBookings([]); setLoading(false); return; }

      const dashRes  = await fetch(`${API_BASE}/api/provider/${me.provider_id}/dashboard`);
      const dashData = await dashRes.json();
      // Show all bookings (sorted by scheduled_at), not just today
      const allBookings = (dashData.bookings || []).sort((a, b) =>
        (b.scheduled_at || '').localeCompare(a.scheduled_at || '')
      );
      setBookings(allBookings);
    } catch (e) {
      console.log('ProviderSchedule error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  if (loading) return (
    <View style={s.center}>
      <ActivityIndicator size="large" color="#263238" />
    </View>
  );

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.content}
        refreshControl={<RefreshControl refreshing={refreshing}
          onRefresh={() => { setRefreshing(true); load(); }} colors={['#263238']} />}>

        <Text style={s.dateLabel}>
          {bookings.length > 0 ? `All Bookings · ${bookings.length} total` : 'Your Schedule'}
        </Text>

        {bookings.length === 0 ? (
          <View style={s.emptyWrap}>
            <Text style={s.emptyIcon}>📅</Text>
            <Text style={s.emptyTitle}>No bookings yet</Text>
            <Text style={s.emptySub}>
              When customers book your services through RozgaarAI, they will appear here automatically.
            </Text>
          </View>
        ) : (
          bookings.map((b, i) => {
            const timeStr = b.scheduled_at
              ? b.scheduled_at.slice(5, 10) + '\n' + b.scheduled_at.slice(11, 16)
              : '—';
            const statusColor = b.status === 'confirmed' ? '#4CAF50' : '#FF9800';
            return (
              <View key={i} style={s.slot}>
                <View style={s.timeCol}>
                  <Text style={s.time}>{timeStr}</Text>
                  {i < bookings.length - 1 && <View style={s.timeLine} />}
                </View>
                <View style={[s.slotCard, { borderLeftColor: statusColor }]}>
                  <View style={s.slotTop}>
                    <Text style={s.slotService}>{b.service_type || 'Service'}</Text>
                    <View style={[s.statusDot, { backgroundColor: statusColor }]}>
                      <Text style={s.statusDotText}>{b.status === 'confirmed' ? '✓' : '!'}</Text>
                    </View>
                  </View>
                  <Text style={s.slotArea}>📍 {b.user_location || '—'}</Text>
                  <View style={s.slotRow}>
                    <Text style={s.slotId}>{b.id}</Text>
                    <Text style={s.slotPrice}>PKR {b.estimated_price_min}–{b.estimated_price_max}</Text>
                  </View>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: '#ECEFF1' },
  center:      { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content:     { padding: 16, paddingBottom: 48 },

  dateLabel:   { fontSize: 13, fontWeight: '700', color: '#263238', marginBottom: 20,
                 textTransform: 'uppercase', letterSpacing: 0.8 },

  emptyWrap:   { alignItems: 'center', paddingTop: 80 },
  emptyIcon:   { fontSize: 56, marginBottom: 16 },
  emptyTitle:  { fontSize: 18, fontWeight: '800', color: '#263238', marginBottom: 8 },
  emptySub:    { fontSize: 13, color: '#90A4AE' },

  slot:        { flexDirection: 'row', marginBottom: 12 },
  timeCol:     { width: 52, alignItems: 'center' },
  time:        { fontSize: 12, fontWeight: '800', color: '#263238', marginTop: 14 },
  timeLine:    { width: 2, flex: 1, backgroundColor: '#B0BEC5', marginTop: 4 },

  slotCard:    { flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 14,
                 marginLeft: 10, elevation: 3, borderLeftWidth: 4,
                 shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
                 shadowOpacity: 0.06, shadowRadius: 4 },
  slotTop:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  slotService: { fontSize: 15, fontWeight: '800', color: '#263238' },
  statusDot:   { width: 26, height: 26, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
  statusDotText:{ fontSize: 13, color: '#fff', fontWeight: '900' },
  slotArea:    { fontSize: 12, color: '#666', marginBottom: 8 },
  slotRow:     { flexDirection: 'row', justifyContent: 'space-between' },
  slotId:      { fontSize: 11, color: '#90A4AE', fontWeight: '600' },
  slotPrice:   { fontSize: 13, fontWeight: '800', color: '#1B5E20' },
});
