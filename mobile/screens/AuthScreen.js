import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { API_BASE } from '../constants';

export default function AuthScreen({ role, onAuthSuccess, onBack }) {
  const [mode,     setMode]     = useState('login');
  const [name,     setName]     = useState('');
  const [phone,    setPhone]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);

  const isProvider = role === 'provider';
  const themeColor = isProvider ? '#263238' : '#1B5E20';

  const submit = async () => {
    if (!phone || !password) {
      Alert.alert('Error', 'Phone and password required');
      return;
    }
    if (mode === 'signup' && !name) {
      Alert.alert('Error', 'Name required for signup');
      return;
    }
    setLoading(true);
    try {
      const endpoint = mode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const body     = mode === 'signup'
        ? { name, phone, password, role }
        : { phone, password };

      const res  = await fetch(`${API_BASE}${endpoint}`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
      });
      const data = await res.json();

      if (!res.ok) {
        Alert.alert('Error', data.detail || 'Something went wrong');
        return;
      }
      if (mode === 'signup') {
        Alert.alert('Success', 'Account created! Please sign in.', [
          { text: 'OK', onPress: () => setMode('login') }
        ]);
        setName('');
        setPassword('');
        return;
      }
      onAuthSuccess(data);
    } catch (e) {
      Alert.alert('Error', 'Cannot connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}
      keyboardShouldPersistTaps="handled">

      <View style={[s.header, { backgroundColor: themeColor }]}>
        <TouchableOpacity style={s.backBtn} onPress={onBack} activeOpacity={0.7}>
          <Text style={s.backArrow}>‹</Text>
          <Text style={s.backText}>Role Selection</Text>
        </TouchableOpacity>
        <Text style={s.logo}>RozgaarAI</Text>
        <Text style={s.roleLabel}>
          {isProvider ? '🔧 Provider' : '🏠 User'} Account
        </Text>
      </View>

      <View style={s.tabs}>
        <TouchableOpacity
          style={[s.tab, mode === 'login' && [s.tabActive, { borderBottomColor: themeColor }]]}
          onPress={() => setMode('login')}>
          <Text style={[s.tabText, mode === 'login' && { color: themeColor }]}>Sign In</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.tab, mode === 'signup' && [s.tabActive, { borderBottomColor: themeColor }]]}
          onPress={() => setMode('signup')}>
          <Text style={[s.tabText, mode === 'signup' && { color: themeColor }]}>Sign Up</Text>
        </TouchableOpacity>
      </View>

      <View style={s.form}>
        {mode === 'signup' && (
          <View style={s.field}>
            <Text style={s.label}>Full Name</Text>
            <TextInput style={s.input} value={name} onChangeText={setName}
              placeholder="Ahmed Khan" placeholderTextColor="#999" />
          </View>
        )}

        <View style={s.field}>
          <Text style={s.label}>Phone Number</Text>
          <TextInput style={s.input} value={phone} onChangeText={setPhone}
            placeholder="03XX-XXXXXXX" placeholderTextColor="#999"
            keyboardType="phone-pad" />
        </View>

        <View style={s.field}>
          <Text style={s.label}>Password</Text>
          <TextInput style={s.input} value={password} onChangeText={setPassword}
            placeholder="••••••••" placeholderTextColor="#999" secureTextEntry />
        </View>

        <TouchableOpacity
          style={[s.btn, { backgroundColor: themeColor }]}
          onPress={submit} disabled={loading}>
          {loading
            ? <ActivityIndicator color="#fff" size="small" />
            : <Text style={s.btnText}>
                {mode === 'login' ? 'Sign In →' : 'Create Account →'}
              </Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  content:   { paddingBottom: 40 },
  header:    { paddingTop: 52, paddingBottom: 28, paddingHorizontal: 20, backgroundColor: 'transparent' },
  backBtn:   { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
               marginBottom: 20, paddingVertical: 4, paddingHorizontal: 2 },
  backArrow: { fontSize: 26, color: 'rgba(255,255,255,0.85)', lineHeight: 28, marginRight: 4 },
  backText:  { color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '600' },
  logo:      { fontSize: 30, fontWeight: '800', color: '#fff', letterSpacing: 1,
               textAlign: 'center', marginBottom: 6 },
  roleLabel: { fontSize: 14, color: 'rgba(255,255,255,0.8)', textAlign: 'center' },
  tabs:      { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  tab:       { flex: 1, paddingVertical: 14, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2 },
  tabText:   { fontSize: 15, fontWeight: '600', color: '#999' },
  form:      { padding: 24, gap: 16 },
  field:     { gap: 6 },
  label:     { fontSize: 13, fontWeight: '600', color: '#444' },
  input:     { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 14, fontSize: 15, color: '#222' },
  btn:       { borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8, elevation: 4 },
  btnText:   { color: '#fff', fontSize: 16, fontWeight: '700' },
});
