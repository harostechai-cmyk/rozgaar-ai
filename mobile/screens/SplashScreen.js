import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export default function SplashScreen({ onDone }) {
  const fade      = useRef(new Animated.Value(0)).current;
  const scale     = useRef(new Animated.Value(0.8)).current;
  const slideUp   = useRef(new Animated.Value(24)).current;
  const barAnim   = useRef(new Animated.Value(0)).current;
  const dotAnim1  = useRef(new Animated.Value(0)).current;
  const dotAnim2  = useRef(new Animated.Value(0)).current;
  const dotAnim3  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Logo entrance
    Animated.parallel([
      Animated.timing(fade,    { toValue: 1,  duration: 600, useNativeDriver: true }),
      Animated.spring(scale,   { toValue: 1,  friction: 6,   useNativeDriver: true }),
      Animated.timing(slideUp, { toValue: 0,  duration: 500, useNativeDriver: true }),
    ]).start();

    // Dot pulse stagger
    const dot = (anim, delay) =>
      Animated.loop(Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 400, delay, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0.3, duration: 400, useNativeDriver: true }),
      ]));
    dot(dotAnim1, 0).start();
    dot(dotAnim2, 160).start();
    dot(dotAnim3, 320).start();

    // Progress bar → navigate
    Animated.timing(barAnim, {
      toValue: 1, duration: 2400, delay: 200, useNativeDriver: false,
    }).start(() => { if (onDone) onDone(); });
  }, []);

  const barWidth = barAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={s.container}>

      {/* Subtle top-right accent circle */}
      <View style={s.accentCircle} />

      <Animated.View style={[s.content, {
        opacity:   fade,
        transform: [{ scale }, { translateY: slideUp }],
      }]}>

        {/* Logo mark */}
        <View style={s.logoWrap}>
          <View style={s.logoBox}>
            <Text style={s.logoText}>R</Text>
          </View>
          <View style={s.logoRing} />
        </View>

        <Text style={s.title}>RozgaarAI</Text>
        <Text style={s.subtitle}>AI Service Orchestrator{'\n'}for Pakistan</Text>

        {/* Dot loader */}
        <View style={s.dots}>
          {[dotAnim1, dotAnim2, dotAnim3].map((d, i) => (
            <Animated.View key={i} style={[s.dot, { opacity: d }]} />
          ))}
        </View>

        {/* Tech badge */}
        <View style={s.badge}>
          <Text style={s.badgeText}>⚡ Google Antigravity  ·  Gemini 2.5 Flash</Text>
        </View>

        {/* Services row */}
        <View style={s.services}>
          {['❄️ AC', '⚡ Elec', '🔧 Plumb', '📚 Tutor'].map((svc, i) => (
            <View key={i} style={s.svcChip}>
              <Text style={s.svcText}>{svc}</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      {/* Progress bar */}
      <View style={s.barTrack}>
        <Animated.View style={[s.barFill, { width: barWidth }]} />
      </View>
      <Text style={s.barLabel}>Loading AI pipeline…</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1B5E20',
    justifyContent: 'center',
    alignItems: 'center',
  },

  accentCircle: {
    position: 'absolute',
    top: -80,
    right: -80,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },

  content: { alignItems: 'center', paddingHorizontal: 32 },

  logoWrap: { position: 'relative', marginBottom: 24 },
  logoBox: {
    width: 96,
    height: 96,
    borderRadius: 28,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  logoText: { fontSize: 48, fontWeight: '900', color: '#1B5E20' },
  logoRing: {
    position: 'absolute',
    top: -6,
    left: -6,
    right: -6,
    bottom: -6,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
  },

  title:    { fontSize: 36, fontWeight: '900', color: '#fff', letterSpacing: 0.5, marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#A5D6A7', textAlign: 'center', lineHeight: 22, marginBottom: 20 },

  dots:    { flexDirection: 'row', gap: 8, marginBottom: 20 },
  dot:     { width: 8, height: 8, borderRadius: 4, backgroundColor: '#4CAF50' },

  badge: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    marginBottom: 20,
  },
  badgeText: { color: '#C8E6C9', fontSize: 12, fontWeight: '700', letterSpacing: 0.3 },

  services:  { flexDirection: 'row', gap: 6 },
  svcChip: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  svcText: { color: '#E8F5E9', fontSize: 11, fontWeight: '600' },

  barTrack: {
    position: 'absolute',
    bottom: 64,
    width: width * 0.55,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill:  { height: '100%', backgroundColor: '#69F0AE', borderRadius: 2 },
  barLabel: {
    position: 'absolute',
    bottom: 40,
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 0.5,
  },
});
