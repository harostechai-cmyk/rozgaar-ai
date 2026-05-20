import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView,
} from 'react-native';
import { getBookings } from '../bookingsStore';

export default function UserProfileScreen({ user, onLogout }) {
  const bookings    = getBookings();
  const firstLetter = (user?.name || 'U')[0].toUpperCase();
  const memberSince = new Date().toLocaleDateString('en-PK', { month: 'long', year: 'numeric' });

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.content}>

        <View style={s.avatarSection}>
          <View style={s.avatar}>
            <Text style={s.avatarLetter}>{firstLetter}</Text>
          </View>
          <Text style={s.name}>{user?.name || 'User'}</Text>
          <Text style={s.phone}>{user?.phone || '—'}</Text>
          <View style={s.roleBadge}>
            <Text style={s.roleText}>🏠 User Account</Text>
          </View>
        </View>

        <View style={s.statsRow}>
          <View style={s.statCard}>
            <Text style={s.statNum}>{bookings.length}</Text>
            <Text style={s.statLabel}>Bookings</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statNum}>{memberSince.split(' ')[0].slice(0, 3)}</Text>
            <Text style={s.statLabel}>Member Since</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statNum}>{user?.role === 'user' ? 'Active' : '—'}</Text>
            <Text style={s.statLabel}>Status</Text>
          </View>
        </View>

        <View style={s.infoCard}>
          <Text style={s.infoTitle}>Account Details</Text>
          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Full Name</Text>
            <Text style={s.infoValue}>{user?.name || '—'}</Text>
          </View>
          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Phone</Text>
            <Text style={s.infoValue}>{user?.phone || '—'}</Text>
          </View>
          <View style={s.infoRow}>
            <Text style={s.infoLabel}>Member Since</Text>
            <Text style={s.infoValue}>{memberSince}</Text>
          </View>
        </View>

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
  safe:          { flex: 1, backgroundColor: '#F8FAF8' },
  content:       { padding: 24, paddingBottom: 48 },

  avatarSection: { alignItems: 'center', marginBottom: 28 },
  avatar:        { width: 90, height: 90, borderRadius: 45, backgroundColor: '#1B5E20',
                   justifyContent: 'center', alignItems: 'center',
                   elevation: 8, marginBottom: 14,
                   shadowColor: '#1B5E20', shadowOffset: { width: 0, height: 4 },
                   shadowOpacity: 0.35, shadowRadius: 8 },
  avatarLetter:  { fontSize: 40, fontWeight: '900', color: '#fff' },
  name:          { fontSize: 24, fontWeight: '900', color: '#1A1A1A', marginBottom: 4 },
  phone:         { fontSize: 15, color: '#666', marginBottom: 12 },
  roleBadge:     { backgroundColor: '#E8F5E9', borderRadius: 20, paddingHorizontal: 16,
                   paddingVertical: 6, borderWidth: 1, borderColor: '#4CAF50' },
  roleText:      { fontSize: 13, fontWeight: '700', color: '#1B5E20' },

  statsRow:      { flexDirection: 'row', gap: 12, marginBottom: 20 },
  statCard:      { flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 16,
                   alignItems: 'center', elevation: 4,
                   shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
                   shadowOpacity: 0.06, shadowRadius: 6 },
  statNum:       { fontSize: 20, fontWeight: '900', color: '#1B5E20', marginBottom: 4 },
  statLabel:     { fontSize: 11, color: '#999', fontWeight: '600' },

  infoCard:      { backgroundColor: '#fff', borderRadius: 16, padding: 20,
                   marginBottom: 24, elevation: 4,
                   shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
                   shadowOpacity: 0.06, shadowRadius: 6 },
  infoTitle:     { fontSize: 13, fontWeight: '900', color: '#1B5E20', textTransform: 'uppercase',
                   letterSpacing: 1, marginBottom: 16 },
  infoRow:       { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10,
                   borderBottomWidth: 1, borderBottomColor: '#F5F5F5' },
  infoLabel:     { fontSize: 14, color: '#666' },
  infoValue:     { fontSize: 14, fontWeight: '700', color: '#1A1A1A' },

  logoutBtn:     { backgroundColor: '#FFEBEE', borderRadius: 12, padding: 16,
                   alignItems: 'center', borderWidth: 1.5, borderColor: '#F44336', marginTop: 4 },
  logoutText:    { color: '#F44336', fontWeight: '700', fontSize: 15 },

  changeRoleBtn: { backgroundColor: 'transparent', borderRadius: 12, padding: 14,
                   alignItems: 'center', borderWidth: 1, borderColor: '#ccc', marginTop: 10 },
  changeRoleText:{ color: '#666', fontWeight: '600', fontSize: 14 },
});
