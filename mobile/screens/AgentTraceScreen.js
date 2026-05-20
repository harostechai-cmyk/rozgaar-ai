import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

const ICONS = {
  parse_intent:          '🔍',
  classify_complexity:   '📊',
  find_providers:        '📍',
  radius_expanded:       '🔭',
  score_providers:       '⭐',
  generate_reasoning:    '🤖',
  calculate_price:       '💰',
  check_slot_conflict:   '🗓️',
  slot_fallback:         '🔄',
  slot_negotiation:      '🤝',
  create_booking:        '✅',
  create_calendar_event: '📅',
  agent_evaluation:      '🧠',
  simulate_notification: '📱',
  provider_alert:        '📣',
  reminder_scheduled:    '⏰',
  budget_adaptation:     '💡',
  confidence_check:      '🎯',
  provider_swap:         '🔀',
};

const STEP_COLORS = {
  parse_intent:          '#1565C0',
  classify_complexity:   '#6A1B9A',
  find_providers:        '#E65100',
  radius_expanded:       '#BF360C',
  score_providers:       '#2E7D32',
  generate_reasoning:    '#1B5E20',
  calculate_price:       '#00695C',
  check_slot_conflict:   '#B71C1C',
  slot_fallback:         '#4E342E',
  slot_negotiation:      '#E65100',
  create_booking:        '#1B5E20',
  create_calendar_event: '#0277BD',
  agent_evaluation:      '#4A148C',
  simulate_notification: '#283593',
  provider_alert:        '#01579B',
  reminder_scheduled:    '#006064',
  budget_adaptation:     '#F57F17',
  confidence_check:      '#1565C0',
  provider_swap:         '#E65100',
};

const SCORING_FACTORS = [
  { key: 'distance',       label: 'Distance',      weight: '25%' },
  { key: 'availability',   label: 'Availability',  weight: '20%' },
  { key: 'rating',         label: 'Rating',        weight: '15%' },
  { key: 'on_time',        label: 'On-time',       weight: '15%' },
  { key: 'review_recency', label: 'Recency',       weight: '10%' },
  { key: 'skill_match',    label: 'Skill Match',   weight: '10%' },
  { key: 'cancellation',   label: 'Cancellations', weight: '3%'  },
  { key: 'capacity',       label: 'Capacity',      weight: '2%'  },
];

function ResultRow({ label, value }) {
  const display = (value === null || value === undefined)
    ? ''
    : typeof value === 'object'
      ? JSON.stringify(value)
      : String(value);
  return (
    <Text style={s.row}>
      <Text style={s.key}>{label}: </Text>
      <Text style={s.val}>{display}</Text>
    </Text>
  );
}

export default function AgentTraceScreen({ route }) {
  const steps  = route.params?.steps || [];
  const totalMs = steps.length > 0 ? (steps[steps.length - 1].elapsed_ms ?? 0) : 0;

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>

      {/* Summary bar */}
      <View style={s.summaryBar}>
        <Text style={s.summaryText}>
          ⚡ Pipeline completed in {String(totalMs)}ms · {steps.length} agents · Google Antigravity
        </Text>
      </View>

      <Text style={s.title}>Agent Pipeline Trace</Text>
      <Text style={s.sub}>{steps.length} steps executed</Text>

      {steps.map((step, idx) => {
        const color = STEP_COLORS[step.step] || '#424242';
        return (
          <View key={idx} style={[s.card, { borderLeftColor: color }]}>

            <View style={s.header}>
              <Text style={s.icon}>{ICONS[step.step] || '⚙️'}</Text>
              <View style={s.titleBlock}>
                <Text style={[s.name, { color }]}>{step.step}</Text>
                <Text style={s.ms}>{String(step.elapsed_ms ?? 0)} ms elapsed</Text>
              </View>
              <View style={[s.statusDot, { backgroundColor: color }]}>
                <Text style={s.statusCheck}>✓</Text>
              </View>
            </View>

            <View style={s.divider} />

            {Object.entries(step.result || {}).map(([k, v]) => (
              <ResultRow key={k} label={k} value={v} />
            ))}

            {/* Gemini reasoning box */}
            {step.step === 'generate_reasoning' && step.result?.reasoning ? (
              <View style={s.geminiBox}>
                <Text style={s.geminiTitle}>🤖 GEMINI 2.5 FLASH  ·  Google Antigravity</Text>
                <Text style={s.geminiText}>{step.result.reasoning}</Text>
                {step.result.fallback_used === false && (
                  <View style={s.geminiLive}>
                    <Text style={s.geminiLiveText}>✓ Live ADK inference  ·  adk_used: true</Text>
                  </View>
                )}
              </View>
            ) : null}

            {/* WHY THIS PROVIDER box */}
            {step.step === 'score_providers' && step.result?.rank_explanation ? (
              <View style={s.whyBox}>
                <Text style={s.whyTitle}>WHY THIS PROVIDER?</Text>
                <Text style={s.whyQuote}>"</Text>
                <Text style={s.whyText}>{step.result.rank_explanation}</Text>
                <Text style={[s.whyQuote, s.whyQuoteClose]}>"</Text>
              </View>
            ) : null}

            {/* 8 scoring factor tags */}
            {step.step === 'score_providers' ? (
              <View style={s.factorsWrap}>
                {SCORING_FACTORS.map(f => (
                  <View key={f.key} style={s.factorTag}>
                    <Text style={s.factorText}>{f.label} {f.weight}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        );
      })}

      {steps.length === 0 && (
        <View style={s.emptyBox}>
          <Text style={s.emptyIcon}>📭</Text>
          <Text style={s.empty}>No trace data available.</Text>
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F8E9' },
  content:   { padding: 16, paddingBottom: 40 },

  summaryBar: {
    backgroundColor: '#1B5E20',
    borderRadius: 12,
    padding: 13,
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#1B5E20',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  summaryText: {
    fontSize: 12,
    color: '#C8E6C9',
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.3,
  },

  title: { fontSize: 20, fontWeight: 'bold', color: '#1B5E20', marginBottom: 2 },
  sub:   { fontSize: 13, color: '#777', marginBottom: 16 },

  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    elevation: 3,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  header:     { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  icon:       { fontSize: 22, marginRight: 10 },
  titleBlock: { flex: 1 },
  name:       { fontSize: 14, fontWeight: '700' },
  ms:         { fontSize: 11, color: '#aaa' },

  statusDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  statusCheck: { fontSize: 13, color: '#fff', fontWeight: '900' },

  divider: { height: 1, backgroundColor: '#F5F5F5', marginBottom: 8 },
  row:     { fontSize: 13, color: '#444', marginBottom: 3, lineHeight: 18 },
  key:     { fontWeight: '600', color: '#2E7D32' },
  val:     { color: '#555' },

  whyBox: {
    backgroundColor: '#E8F5E9',
    borderRadius: 10,
    padding: 12,
    marginTop: 10,
    borderWidth: 1.5,
    borderColor: '#66BB6A',
  },
  whyTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: '#1B5E20',
    marginBottom: 4,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  whyQuote:      { fontSize: 30, color: '#4CAF50', lineHeight: 22, fontWeight: '900' },
  whyQuoteClose: { textAlign: 'right', marginTop: -4 },
  whyText: {
    fontSize: 13,
    color: '#2E7D32',
    lineHeight: 20,
    fontStyle: 'italic',
    marginHorizontal: 8,
    marginVertical: 2,
  },

  factorsWrap: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  factorTag: {
    backgroundColor: '#F1F8E9',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#C8E6C9',
    marginRight: 4,
    marginBottom: 4,
  },
  factorText: { fontSize: 10, color: '#2E7D32', fontWeight: '700' },

  emptyBox: { alignItems: 'center', marginTop: 60 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  empty:     { color: '#bbb', fontSize: 14 },

  geminiBox: {
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
    borderWidth: 1.5,
    borderColor: '#1B5E20',
  },
  geminiTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#1B5E20',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  geminiText: {
    fontSize: 13,
    color: '#2E3A2E',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  geminiLive: {
    marginTop: 10,
    backgroundColor: '#1B5E20',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  geminiLiveText: { fontSize: 10, color: '#C8E6C9', fontWeight: '800', letterSpacing: 0.3 },
});
