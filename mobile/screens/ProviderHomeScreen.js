import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator,
  RefreshControl, SafeAreaView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { API_BASE } from '../constants';

export default function ProviderHomeScreen({ user }) {
  const [data,        setData]        = useState(null);
  const [isNew,       setIsNew]       = useState(false);
  const [loading,     setLoading]     = useState(true);
  const [refreshing,  setRefreshing]  = useState(false);
  const providerName = user?.name || '';

  const load = async () => {
    try {
      const res  = await fetch(`${API_BASE}/api/providers`);
      const json = await res.json();
      const all  = json.providers || [];
      const me   = all.find(p =>
        providerName && p.name.toLowerCase().includes(providerName.toLowerCase())
      );
      if (!me) {
        setIsNew(true);
        setData(null);
        return;
      }
      setIsNew(false);
      const dashRes = await fetch(`${API_BASE}/api/provider/${me.provider_id}/dashboard`);
      setData(await dashRes.json());
    } catch (e) {
      console.log('ProviderHome error:', e);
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

  if (isNew) {
    const initials = providerName
      .split(' ')
      .map(w => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'P';
    return (
      <SafeAreaView style={s.safe}>
        <ScrollView contentContainerStyle={s.content}>
          <View style={s.heroCard}>
            <View style={s.heroTop}>
              <View style={s.heroAvatar}>
                <Text style={s.heroAvatarText}>{initials}</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={s.heroName}>{providerName}</Text>
                <Text style={s.heroSub}>New Provider Account</Text>
                <Text style={s.heroArea}>📱 {user?.phone || '—'}</Text>
              </View>
              <View style={[s.statusBadge, { backgroundColor: '#E8F5E920', borderColor: '#4CAF50' }]}>
                <Text style={[s.statusText, { color: '#4CAF50' }]}>● Active</Text>
              </View>
            </View>
            <View style={s.statsRow}>
              {[['0', 'Bookings'], ['PKR 0', 'Earned'], ['—', 'On-time'], ['0/3', 'Today']].map(([n, l]) => (
                <View key={l} style={s.statCard}>
                  <Text style={s.statNum}>{n}</Text>
                  <Text style={s.statLbl}>{l}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={s.welcomeCard}>
            <Text style={s.welcomeIcon}>🎉</Text>
            <Text style={s.welcomeTitle}>Welcome to RozgaarAI!</Text>
            <Text style={s.welcomeSub}>
              Your provider profile is active. Once customers book your services through the AI pipeline,
              your bookings and earnings will appear here.
            </Text>
          </View>

          <View style={s.tipCard}>
            <Text style={s.tipTitle}>How it works</Text>
            <Text style={s.tipItem}>📍  Customers search for your service type in your area</Text>
            <Text style={s.tipItem}>🤖  Gemini AI ranks providers by distance, rating & availability</Text>
            <Text style={s.tipItem}>📲  You receive a notification when booked</Text>
            <Text style={s.tipItem}>⭐  Customers rate you after the job is done</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const { provider: p, bookings, total_bookings, total_earnings, notifications } = data;
  const isFull    = p.current_bookings >= p.capacity_per_day;
  const statusCol = isFull ? '#F44336' : '#4CAF50';

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.content}
        refreshControl={<RefreshControl refreshing={refreshing}
          onRefresh={() => { setRefreshing(true); load(); }} colors={['#263238']} />}>

        <View style={s.heroCard}>
          <View style={s.heroTop}>
            <View style={s.heroAvatar}>
              <Text style={s.heroAvatarText}>{p.name[0]}</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={s.heroName}>{p.name}</Text>
              <Text style={s.heroSub}>{p.category} · {p.specialization_level}</Text>
              <Text style={s.heroArea}>📍 {p.area}, {p.city}</Text>
            </View>
            <View style={[s.statusBadge, { backgroundColor: statusCol + '25', borderColor: statusCol }]}>
              <Text style={[s.statusText, { color: statusCol }]}>
                {isFull ? '● Full' : '● Open'}
              </Text>
            </View>
          </View>

          <View style={s.statsRow}>
            <View style={s.statCard}>
              <Text style={s.statNum}>{total_bookings}</Text>
              <Text style={s.statLbl}>Bookings</Text>
            </View>
            <View style={s.statCard}>
              <Text style={s.statNum}>
                {total_earnings > 0 ? (total_earnings / 1000).toFixed(1) + 'K' : '0'}
              </Text>
              <Text style={s.statLbl}>PKR Earned</Text>
            </View>
            <View style={s.statCard}>
              <Text style={s.statNum}>{Math.round(p.on_time_score * 100)}%</Text>
              <Text style={s.statLbl}>On-time</Text>
            </View>
            <View style={s.statCard}>
              <Text style={s.statNum}>{p.current_bookings}/{p.capacity_per_day}</Text>
              <Text style={s.statLbl}>Today</Text>
            </View>
          </View>

          <View style={s.ratingRow}>
            <Text style={s.ratingStars}>{'★'.repeat(Math.round(p.rating))}{'☆'.repeat(5 - Math.round(p.rating))}</Text>
            <Text style={s.ratingVal}>{p.rating}/5 · {p.reviews_count} reviews</Text>
          </View>
        </View>

        <Text style={s.sectionTitle}>Recent Bookings</Text>
        {bookings.length === 0
          ? <Text style={s.emptyText}>No recent bookings</Text>
          : bookings.slice(0, 5).map((b, i) => (
            <View key={i} style={s.bookingCard}>
              <View style={s.bookingRow}>
                <Text style={s.bookingId}>{b.id}</Text>
                <View style={[s.badge, b.status === 'confirmed' ? s.badgeGreen : s.badgeOrange]}>
                  <Text style={s.badgeText}>{b.status}</Text>
                </View>
              </View>
              <Text style={s.bookingService}>{b.service_type} · {b.complexity}</Text>
              <View style={s.bookingFooter}>
                <Text style={s.bookingTime}>{b.scheduled_at?.slice(0, 16).replace('T', ' ')}</Text>
                <Text style={s.bookingPrice}>PKR {b.estimated_price_min}–{b.estimated_price_max}</Text>
              </View>
            </View>
          ))
        }

        {notifications.slice(0, 3).length > 0 && (
          <>
            <Text style={s.sectionTitle}>Recent Notifications</Text>
            {notifications.slice(0, 3).map((n, i) => (
              <View key={i} style={s.notifCard}>
                <Text style={s.notifMsg}>{n.message}</Text>
                <Text style={s.notifTime}>{n.scheduled_at?.slice(0, 16)}</Text>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: '#ECEFF1' },
  center:       { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content:      { padding: 16, paddingBottom: 48 },

  heroCard:     { backgroundColor: '#263238', borderRadius: 20, padding: 20, marginBottom: 20,
                  elevation: 6, shadowColor: '#263238', shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3, shadowRadius: 8 },
  heroTop:      { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  heroAvatar:   { width: 54, height: 54, borderRadius: 27, backgroundColor: '#455A64',
                  justifyContent: 'center', alignItems: 'center' },
  heroAvatarText:{ fontSize: 22, fontWeight: '900', color: '#fff' },
  heroName:     { fontSize: 17, fontWeight: '800', color: '#fff' },
  heroSub:      { fontSize: 12, color: '#90A4AE', marginTop: 2 },
  heroArea:     { fontSize: 12, color: '#78909C', marginTop: 2 },
  statusBadge:  { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1 },
  statusText:   { fontSize: 12, fontWeight: '800' },

  statsRow:     { flexDirection: 'row', gap: 8, marginBottom: 16 },
  statCard:     { flex: 1, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 10, alignItems: 'center' },
  statNum:      { fontSize: 14, fontWeight: '900', color: '#fff', marginBottom: 2 },
  statLbl:      { fontSize: 9, color: '#90A4AE', fontWeight: '600', textTransform: 'uppercase' },

  ratingRow:    { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ratingStars:  { fontSize: 16, color: '#FFD740', letterSpacing: 2 },
  ratingVal:    { fontSize: 12, color: '#90A4AE' },

  welcomeCard:  { backgroundColor: '#fff', borderRadius: 16, padding: 24, marginBottom: 16,
                  alignItems: 'center', elevation: 3 },
  welcomeIcon:  { fontSize: 48, marginBottom: 12 },
  welcomeTitle: { fontSize: 20, fontWeight: '900', color: '#263238', marginBottom: 8 },
  welcomeSub:   { fontSize: 13, color: '#546E7A', textAlign: 'center', lineHeight: 20 },

  tipCard:      { backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 16, elevation: 2 },
  tipTitle:     { fontSize: 13, fontWeight: '900', color: '#263238', textTransform: 'uppercase',
                  letterSpacing: 0.8, marginBottom: 14 },
  tipItem:      { fontSize: 13, color: '#546E7A', marginBottom: 10, lineHeight: 18 },

  sectionTitle: { fontSize: 13, fontWeight: '800', color: '#263238', textTransform: 'uppercase',
                  letterSpacing: 0.8, marginBottom: 10 },
  emptyText:    { fontSize: 13, color: '#90A4AE', marginBottom: 16 },

  bookingCard:  { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 8,
                  elevation: 3, borderLeftWidth: 4, borderLeftColor: '#4CAF50',
                  shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.05, shadowRadius: 4 },
  bookingRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  bookingId:    { fontSize: 13, fontWeight: '800', color: '#263238' },
  badge:        { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeGreen:   { backgroundColor: '#E8F5E9' },
  badgeOrange:  { backgroundColor: '#FFF3E0' },
  badgeText:    { fontSize: 10, fontWeight: '800', color: '#263238' },
  bookingService:{ fontSize: 12, color: '#546E7A', marginBottom: 6 },
  bookingFooter:{ flexDirection: 'row', justifyContent: 'space-between' },
  bookingTime:  { fontSize: 11, color: '#90A4AE' },
  bookingPrice: { fontSize: 13, fontWeight: '800', color: '#1B5E20' },

  notifCard:    { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 8, elevation: 2 },
  notifMsg:     { fontSize: 13, color: '#333', lineHeight: 18 },
  notifTime:    { fontSize: 11, color: '#aaa', marginTop: 4 },
});
