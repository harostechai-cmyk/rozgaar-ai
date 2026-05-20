import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView,
  ScrollView, ActivityIndicator,
} from 'react-native';
import { API_BASE } from '../constants';

export default function ProviderProfileScreen({ user, onLogout }) {
  const [provider, setProvider] = useState(null);
  const [loading,  setLoading]  = useState(true);
  const providerName = user?.name || '';
  const firstLetter  = providerName[0]?.toUpperCase() || 'P';

  useEffect(() => {
    (async () => {
      try {
        const res  = await fetch(`${API_BASE}/api/providers`);
        const json = await res.json();
        const all  = json.providers || [];
        const me   = all.find(p =>
          providerName && p.name.toLowerCase().includes(providerName.toLowerCase())
        );
        setProvider(me || null);
      } catch (e) {
        console.log('ProviderProfile error:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return (
    <View style={s.center}>
      <ActivityIndicator size="large" color="#263238" />
    </View>
  );

  const slots = (() => {
    try { return JSON.parse(provider?.availability_slots || '[]'); } catch { return []; }
  })();

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.content}>

        <View style={s.avatarSection}>
          <View style={s.avatar}>
            <Text style={s.avatarLetter}>{firstLetter}</Text>
          </View>
          <Text style={s.name}>{providerName || provider?.name || 'Provider'}</Text>
          <Text style={s.category}>{provider?.category || 'New Provider'}</Text>
          {provider?.verified ? (
            <View style={s.verifiedBadge}>
              <Text style={s.verifiedText}>✓ Verified Provider</Text>
            </View>
          ) : null}
        </View>

        <View style={s.statsRow}>
          <View style={s.statCard}>
            <Text style={s.statNum}>⭐ {provider?.rating || '—'}</Text>
            <Text style={s.statLabel}>Rating</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statNum}>{provider?.reviews_count || 0}</Text>
            <Text style={s.statLabel}>Reviews</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statNum}>{Math.round((provider?.on_time_score || 0) * 100)}%</Text>
            <Text style={s.statLabel}>On-time</Text>
          </View>
        </View>

        <View style={s.infoCard}>
          <Text style={s.infoTitle}>Provider Details</Text>
          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Category</Text>
            <Text style={s.infoValue}>{provider?.category || '—'}</Text>
          </View>
          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Area</Text>
            <Text style={s.infoValue}>{provider?.area}, {provider?.city}</Text>
          </View>
          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Level</Text>
            <Text style={s.infoValue}>{provider?.specialization_level || '—'}</Text>
          </View>
          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Rate</Text>
            <Text style={s.infoValue}>PKR {provider?.price_per_hour || '—'}/hr</Text>
          </View>
          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Visit Fee</Text>
            <Text style={s.infoValue}>PKR {provider?.price_visit_fee || '—'}</Text>
          </View>
        </View>

        {slots.length > 0 && (
          <View style={s.slotsCard}>
            <Text style={s.infoTitle}>Availability Slots</Text>
            <View style={s.slotsWrap}>
              {slots.map((slot, i) => (
                <View key={i} style={s.slotChip}>
                  <Text style={s.slotText}>{slot}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <TouchableOpacity style={s.logoutBtn} onPress={onLogout} activeOpacity={0.8}>
          <Text style={s.logoutText}>🚪  Logout</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.changeRoleBtn} onPress={onLogout} activeOpacity={0.8}>
          <Text style={s.changeRoleText}>← Change Role</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: '#ECEFF1' },
  center:        { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content:       { padding: 24, paddingBottom: 48 },

  avatarSection: { alignItems: 'center', marginBottom: 24 },
  avatar:        { width: 90, height: 90, borderRadius: 45, backgroundColor: '#263238',
                   justifyContent: 'center', alignItems: 'center', elevation: 8,
                   marginBottom: 12 },
  avatarLetter:  { fontSize: 40, fontWeight: '900', color: '#fff' },
  name:          { fontSize: 22, fontWeight: '900', color: '#263238', marginBottom: 4 },
  category:      { fontSize: 14, color: '#546E7A', marginBottom: 10 },
  verifiedBadge: { backgroundColor: '#E8F5E9', borderRadius: 20, paddingHorizontal: 14,
                   paddingVertical: 5, borderWidth: 1, borderColor: '#4CAF50' },
  verifiedText:  { fontSize: 12, fontWeight: '700', color: '#1B5E20' },

  statsRow:      { flexDirection: 'row', gap: 10, marginBottom: 18 },
  statCard:      { flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 14,
                   alignItems: 'center', elevation: 3 },
  statNum:       { fontSize: 16, fontWeight: '900', color: '#263238', marginBottom: 3 },
  statLabel:     { fontSize: 10, color: '#90A4AE', fontWeight: '600' },

  infoCard:      { backgroundColor: '#fff', borderRadius: 16, padding: 20,
                   marginBottom: 16, elevation: 3 },
  slotsCard:     { backgroundColor: '#fff', borderRadius: 16, padding: 20,
                   marginBottom: 20, elevation: 3 },
  infoTitle:     { fontSize: 12, fontWeight: '900', color: '#263238', textTransform: 'uppercase',
                   letterSpacing: 1, marginBottom: 14 },
  infoRow:       { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9,
                   borderBottomWidth: 1, borderBottomColor: '#F5F5F5' },
  infoLabel:     { fontSize: 13, color: '#666' },
  infoValue:     { fontSize: 13, fontWeight: '700', color: '#263238' },

  slotsWrap:     { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slotChip:      { backgroundColor: '#ECEFF1', borderRadius: 20, paddingHorizontal: 12,
                   paddingVertical: 6, borderWidth: 1, borderColor: '#B0BEC5' },
  slotText:      { fontSize: 12, fontWeight: '600', color: '#263238' },

  logoutBtn:     { backgroundColor: '#FFEBEE', borderRadius: 12, padding: 16,
                   alignItems: 'center', borderWidth: 1.5, borderColor: '#F44336', marginTop: 4 },
  logoutText:    { color: '#F44336', fontWeight: '700', fontSize: 15 },

  changeRoleBtn: { backgroundColor: 'transparent', borderRadius: 12, padding: 12,
                   alignItems: 'center', borderWidth: 1, borderColor: '#ccc', marginTop: 10 },
  changeRoleText:{ color: '#666', fontWeight: '600', fontSize: 14 },
});
