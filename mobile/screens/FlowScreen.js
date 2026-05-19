import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

function getStep(steps, name) {
  return steps.find(s => s.step === name) || null;
}

function DataLine({ label, value }) {
  if (value === null || value === undefined || value === '') return null;
  return (
    <Text style={s.dataLine} numberOfLines={3}>
      <Text style={s.dataKey}>{label}: </Text>
      <Text style={s.dataVal}>{String(value)}</Text>
    </Text>
  );
}

export default function FlowScreen({ route }) {
  const result = route.params?.result || {};
  const intent = result.intent || {};
  const steps  = result.agent_steps || [];

  const complexStep = getStep(steps, 'classify_complexity');
  const findStep    = getStep(steps, 'find_providers');
  const scoreStep   = getStep(steps, 'score_providers');
  const bookingStep = getStep(steps, 'create_booking');
  const notifStep   = getStep(steps, 'simulate_notification');

  const rankExpl = scoreStep?.result?.rank_explanation || '';

  const nodes = [
    {
      color: '#1565C0',
      agent: 'USER INPUT',
      label: 'User Request Received',
      data: [
        { label: 'Message', value: intent.raw_input || '—' },
      ],
    },
    {
      color: '#6A1B9A',
      agent: 'IntentParser Agent',
      label: 'INTENT PARSED',
      data: [
        { label: 'Service',    value: intent.service_type },
        { label: 'Area',       value: intent.location?.area },
        { label: 'Language',   value: intent.language },
        { label: 'Confidence', value: intent.confidence !== undefined
            ? `${Math.round(intent.confidence * 100)}%` : undefined },
      ],
    },
    {
      color: '#E65100',
      agent: 'ComplexityClassifier Agent',
      label: 'COMPLEXITY CLASSIFIED',
      data: [
        { label: 'Complexity',       value: complexStep?.result?.complexity },
        { label: 'Price Multiplier', value: complexStep?.result?.price_multiplier !== undefined
            ? `×${complexStep.result.price_multiplier}` : undefined },
      ],
    },
    {
      color: '#00695C',
      agent: 'ProviderDiscovery Agent',
      label: 'PROVIDERS DISCOVERED',
      data: [
        { label: 'Found',  value: findStep?.result?.found },
        { label: 'Area',   value: findStep?.result?.area },
        { label: 'Radius', value: findStep?.result?.radius_km !== undefined
            ? `${findStep.result.radius_km} km` : undefined },
      ],
    },
    {
      color: '#2E7D32',
      agent: 'Ranking & Pricing Agent',
      label: 'PROVIDER SELECTED',
      data: [
        { label: 'Provider', value: scoreStep?.result?.top_provider },
        { label: 'Score',    value: scoreStep?.result?.top_score },
        { label: 'Reason',   value: rankExpl
            ? rankExpl.slice(0, 80) + (rankExpl.length > 80 ? '…' : '')
            : undefined },
      ],
    },
    {
      color: '#1B5E20',
      agent: 'Booking Agent → Provider Notified',
      label: 'BOOKING CONFIRMED',
      data: [
        { label: 'Booking ID',   value: bookingStep?.result?.booking_id || result.booking?.booking_id },
        { label: 'Status',       value: bookingStep?.result?.status || result.booking?.status },
        { label: 'Notification', value: notifStep?.result?.status },
      ],
    },
  ];

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>
      <Text style={s.title}>Message Journey</Text>
      <Text style={s.sub}>End-to-end agentic pipeline trace</Text>

      {nodes.map((node, idx) => {
        const isLast = idx === nodes.length - 1;
        return (
          <View key={idx} style={s.nodeRow}>

            {/* Left column: dot + connector line */}
            <View style={s.timelineCol}>
              <View style={[s.dot, { backgroundColor: node.color }]} />
              {!isLast ? (
                <View style={[s.connector, { backgroundColor: node.color + '55' }]} />
              ) : null}
            </View>

            {/* Right column: card */}
            <View style={[s.card, { borderLeftColor: node.color }]}>
              <Text style={[s.agentName, { color: node.color }]}>{node.agent}</Text>
              <Text style={s.nodeLabel}>{node.label}</Text>
              {node.data.map((d, i) => (
                <DataLine key={i} label={d.label} value={d.value} />
              ))}
            </View>

          </View>
        );
      })}

      {/* Footer */}
      <View style={s.delivered}>
        <Text style={s.deliveredText}>✓  Delivered to Provider</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F8E9' },
  content:   { padding: 16, paddingBottom: 48 },

  title: { fontSize: 20, fontWeight: 'bold', color: '#1B5E20', marginBottom: 2 },
  sub:   { fontSize: 13, color: '#777', marginBottom: 24 },

  nodeRow: {
    flexDirection: 'row',
    alignItems:    'stretch',
  },

  timelineCol: {
    width:       30,
    alignItems:  'center',
    paddingTop:  14,
  },
  dot: {
    width:        14,
    height:       14,
    borderRadius: 7,
    elevation:    2,
  },
  connector: {
    width:     2,
    flex:      1,
    minHeight: 20,
    marginTop: 4,
  },

  card: {
    flex:           1,
    backgroundColor: '#fff',
    borderRadius:   10,
    borderLeftWidth: 4,
    padding:        13,
    marginLeft:     10,
    marginBottom:   12,
    elevation:      2,
    shadowColor:    '#000',
    shadowOffset:   { width: 0, height: 1 },
    shadowOpacity:  0.06,
    shadowRadius:   3,
  },
  agentName: {
    fontSize:   11,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  nodeLabel: {
    fontSize:     13,
    fontWeight:   '600',
    color:        '#333',
    marginBottom: 6,
  },
  dataLine: {
    fontSize:     13,
    color:        '#555',
    lineHeight:   19,
    marginBottom: 2,
  },
  dataKey: { fontWeight: '600', color: '#2E7D32' },
  dataVal: { color:    '#444' },

  delivered: {
    backgroundColor: '#E8F5E9',
    borderRadius:    12,
    padding:         14,
    alignItems:      'center',
    marginTop:       4,
    borderWidth:     1,
    borderColor:     '#4CAF50',
  },
  deliveredText: {
    fontSize:      14,
    fontWeight:    '700',
    color:         '#1B5E20',
    letterSpacing: 0.5,
  },
});
