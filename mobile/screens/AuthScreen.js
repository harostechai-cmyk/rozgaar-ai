import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator, Alert,
  SafeAreaView, Platform,
} from 'react-native';
import { API_BASE } from '../constants';

export default function AuthScreen({ role, onAuthSuccess, onBack }) {
  // mode: 'login' | 'signup' | 'forgot'
  const [mode,        setMode]        = useState('login');
  const [name,        setName]        = useState('');
  const [phone,       setPhone]       = useState('');
  const [password,    setPassword]    = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPw,   setConfirmPw]   = useState('');
  const [loading,     setLoading]     = useState(false);

  const isProvider = role === 'provider';
  const themeColor = isProvider ? '#263238' : '#1B5E20';

  // ── Sign In / Sign Up ──────────────────────────────────────────────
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
        Alert.alert('Account Created!', 'Please sign in with your new account.', [
          { text: 'Sign In', onPress: () => { setMode('login'); setPassword(''); setName(''); } }
        ]);
        return;
      }
      onAuthSuccess(data);
    } catch {
      Alert.alert('Error', 'Cannot connect to server');
    } finally {
      setLoading(false);
    }
  };

  // ── Reset Password ─────────────────────────────────────────────────
  const submitReset = async () => {
    if (!phone) {
      Alert.alert('Error', 'Phone number required');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPw) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const res  = await fetch(`${API_BASE}/api/auth/reset-password`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ phone, new_password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        Alert.alert('Error', data.detail || 'Could not reset password');
        return;
      }
      Alert.alert('Password Updated!', 'You can now sign in with your new password.', [
        { text: 'Sign In', onPress: () => {
          setMode('login');
          setNewPassword('');
          setConfirmPw('');
          setPassword('');
        }}
      ]);
    } catch {
      Alert.alert('Error', 'Cannot connect to server');
    } finally {
      setLoading(false);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={[s.safe, { backgroundColor: themeColor }]}>
      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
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

        {/* Body card */}
        <View style={s.card}>

          {/* ── FORGOT PASSWORD mode ── */}
          {mode === 'forgot' ? (
            <>
              <Text style={s.forgotTitle}>Reset Password</Text>
              <Text style={s.forgotSub}>
                Enter your registered phone number and choose a new password.
              </Text>

              <View style={s.field}>
                <Text style={s.label}>Phone Number</Text>
                <TextInput
                  style={s.input}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="03XX-XXXXXXX"
                  placeholderTextColor="#999"
                  keyboardType="phone-pad"
                />
              </View>

              <View style={s.field}>
                <Text style={s.label}>New Password</Text>
                <TextInput
                  style={s.input}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="Min. 6 characters"
                  placeholderTextColor="#999"
                  secureTextEntry
                />
              </View>

              <View style={s.field}>
                <Text style={s.label}>Confirm Password</Text>
                <TextInput
                  style={[
                    s.input,
                    confirmPw.length > 0 && newPassword !== confirmPw && s.inputError,
                  ]}
                  value={confirmPw}
                  onChangeText={setConfirmPw}
                  placeholder="Re-enter new password"
                  placeholderTextColor="#999"
                  secureTextEntry
                />
                {confirmPw.length > 0 && newPassword !== confirmPw && (
                  <Text style={s.errorText}>Passwords do not match</Text>
                )}
              </View>

              <TouchableOpacity
                style={[s.btn, { backgroundColor: themeColor }]}
                onPress={submitReset}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading
                  ? <ActivityIndicator color="#fff" size="small" />
                  : <Text style={s.btnText}>Update Password →</Text>}
              </TouchableOpacity>

              <TouchableOpacity
                style={s.linkRow}
                onPress={() => { setMode('login'); setNewPassword(''); setConfirmPw(''); }}
              >
                <Text style={[s.linkText, { color: themeColor }]}>← Back to Sign In</Text>
              </TouchableOpacity>
            </>

          ) : (
            /* ── LOGIN / SIGNUP mode ── */
            <>
              {/* Tabs */}
              <View style={s.tabs}>
                <TouchableOpacity
                  style={[s.tab, mode === 'login' && [s.tabActive, { borderBottomColor: themeColor }]]}
                  onPress={() => setMode('login')}
                >
                  <Text style={[s.tabText, mode === 'login' && { color: themeColor }]}>Sign In</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.tab, mode === 'signup' && [s.tabActive, { borderBottomColor: themeColor }]]}
                  onPress={() => setMode('signup')}
                >
                  <Text style={[s.tabText, mode === 'signup' && { color: themeColor }]}>Sign Up</Text>
                </TouchableOpacity>
              </View>

              <View style={s.form}>
                {mode === 'signup' && (
                  <View style={s.field}>
                    <Text style={s.label}>Full Name</Text>
                    <TextInput
                      style={s.input}
                      value={name}
                      onChangeText={setName}
                      placeholder="Ahmed Khan"
                      placeholderTextColor="#999"
                    />
                  </View>
                )}

                <View style={s.field}>
                  <Text style={s.label}>Phone Number</Text>
                  <TextInput
                    style={s.input}
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="03XX-XXXXXXX"
                    placeholderTextColor="#999"
                    keyboardType="phone-pad"
                  />
                </View>

                <View style={s.field}>
                  <View style={s.labelRow}>
                    <Text style={s.label}>Password</Text>
                    {mode === 'login' && (
                      <TouchableOpacity onPress={() => setMode('forgot')} activeOpacity={0.7}>
                        <Text style={[s.forgotLink, { color: themeColor }]}>Forgot Password?</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  <TextInput
                    style={s.input}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="••••••••"
                    placeholderTextColor="#999"
                    secureTextEntry
                  />
                </View>

                <TouchableOpacity
                  style={[s.btn, { backgroundColor: themeColor }]}
                  onPress={submit}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  {loading
                    ? <ActivityIndicator color="#fff" size="small" />
                    : <Text style={s.btnText}>
                        {mode === 'login' ? 'Sign In →' : 'Create Account →'}
                      </Text>}
                </TouchableOpacity>
              </View>
            </>
          )}

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:       { flex: 1 },
  scroll:     { flex: 1, backgroundColor: '#F5F5F5' },
  content:    { flexGrow: 1, paddingBottom: Platform.OS === 'android' ? 48 : 32 },

  header:     { paddingTop: 16, paddingBottom: 28, paddingHorizontal: 20 },
  backBtn:    { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
                marginBottom: 20, paddingVertical: 4 },
  backArrow:  { fontSize: 26, color: 'rgba(255,255,255,0.85)', lineHeight: 28, marginRight: 4 },
  backText:   { color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '600' },
  logo:       { fontSize: 30, fontWeight: '800', color: '#fff', letterSpacing: 1,
                textAlign: 'center', marginBottom: 6 },
  roleLabel:  { fontSize: 14, color: 'rgba(255,255,255,0.8)', textAlign: 'center' },

  card:       { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28,
                flex: 1, paddingBottom: 24 },

  // Tabs
  tabs:       { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#eee' },
  tab:        { flex: 1, paddingVertical: 16, alignItems: 'center' },
  tabActive:  { borderBottomWidth: 2 },
  tabText:    { fontSize: 15, fontWeight: '600', color: '#999' },

  // Form
  form:       { padding: 24, gap: 16 },
  field:      { gap: 6 },
  labelRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label:      { fontSize: 13, fontWeight: '600', color: '#444' },
  forgotLink: { fontSize: 12, fontWeight: '600' },
  input:      { backgroundColor: '#F9F9F9', borderWidth: 1, borderColor: '#E0E0E0',
                borderRadius: 10, padding: 14, fontSize: 15, color: '#222' },
  inputError: { borderColor: '#F44336' },
  errorText:  { fontSize: 11, color: '#F44336', marginTop: 2 },
  btn:        { borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8, elevation: 4 },
  btnText:    { color: '#fff', fontSize: 16, fontWeight: '700' },

  // Forgot password
  forgotTitle:{ fontSize: 22, fontWeight: '800', color: '#263238', padding: 24,
                paddingBottom: 4 },
  forgotSub:  { fontSize: 13, color: '#666', paddingHorizontal: 24, marginBottom: 8,
                lineHeight: 19 },
  linkRow:    { alignItems: 'center', marginTop: 16 },
  linkText:   { fontSize: 13, fontWeight: '600' },
});
