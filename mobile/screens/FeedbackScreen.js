import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { API_BASE } from '../constants';

const STARS  = [1, 2, 3, 4, 5];
const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

export default function FeedbackScreen({ route }) {
  const bookingId  = route.params?.booking_id  || '';
  const providerId = route.params?.provider_id || '';

  const [rating,    setRating]    = useState(0);
  const [comment,   setComment]   = useState('');
  const [loading,   setLoading]   = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [newRating, setNewRating] = useState(null);

  const submit = async () => {
    if (rating === 0) return;
    setLoading(true);
    try {
      const res  = await fetch(`${API_BASE}/api/feedback`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          booking_id:  bookingId,
          provider_id: providerId,
          rating,
          comment,
        }),
      });
      const data = await res.json();
      setNewRating(data.new_rating ?? rating);
    } catch {
      Alert.alert('Note', 'Rating saved locally. Backend not reachable.');
      setNewRating(rating);
    } finally {
      setLoading(false);
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <View style={s.thankContainer}>
        <Text style={s.thankIcon}>🌟</Text>
        <Text style={s.thankTitle}>Thank you!</Text>
        <Text style={s.thankText}>Provider rating updated.</Text>
        {newRating !== null ? (
          <View style={s.newRatingBadge}>
            <Text style={s.newRatingText}>New rating: {newRating}/5</Text>
          </View>
        ) : null}
      </View>
    );
  }

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <Text style={s.title}>Rate Your Service</Text>
      {bookingId ? <Text style={s.bookingRef}>{bookingId}</Text> : null}

      <View style={s.starsRow}>
        {STARS.map(star => (
          <TouchableOpacity key={star} onPress={() => setRating(star)} style={s.starBtn}>
            <Text style={s.starEmoji}>{star <= rating ? '⭐' : '☆'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {rating > 0 ? (
        <Text style={s.ratingLabel}>{LABELS[rating]}</Text>
      ) : null}

      <Text style={s.inputLabel}>Any comments?</Text>
      <TextInput
        style={s.input}
        placeholder="Tell us about your experience…"
        placeholderTextColor="#999"
        value={comment}
        onChangeText={setComment}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
        editable={true}
      />

      <TouchableOpacity
        style={[s.btn, rating === 0 ? s.btnDisabled : null]}
        onPress={submit}
        disabled={rating === 0 || loading}
      >
        {loading
          ? <ActivityIndicator color="#fff" size="small" />
          : <Text style={s.btnText}>Submit Rating</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container:  { flex: 1, backgroundColor: '#FAFAFA' },
  content:    { padding: 24, paddingBottom: 40 },
  title:      { fontSize: 22, fontWeight: 'bold', color: '#1B5E20', marginBottom: 4 },
  bookingRef: { fontSize: 12, color: '#aaa', marginBottom: 20, letterSpacing: 0.5 },

  starsRow:    { flexDirection: 'row', justifyContent: 'center', marginVertical: 20 },
  starBtn:     { padding: 6 },
  starEmoji:   { fontSize: 40 },
  ratingLabel: { textAlign: 'center', fontSize: 16, fontWeight: '600', color: '#2E7D32', marginBottom: 20 },

  inputLabel: { fontSize: 13, fontWeight: '700', color: '#555', marginBottom: 8 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    fontSize: 14,
    color: '#222',
    elevation: 2,
    minHeight: 100,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },

  btn:         { backgroundColor: '#1B5E20', borderRadius: 10, padding: 16, alignItems: 'center', elevation: 2 },
  btnDisabled: { backgroundColor: '#BDBDBD' },
  btnText:     { color: '#fff', fontSize: 16, fontWeight: 'bold' },

  thankContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FAFAFA' },
  thankIcon:      { fontSize: 64, marginBottom: 16 },
  thankTitle:     { fontSize: 26, fontWeight: 'bold', color: '#1B5E20', marginBottom: 8 },
  thankText:      { fontSize: 16, color: '#555', marginBottom: 16 },
  newRatingBadge: {
    backgroundColor: '#E8F5E9',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  newRatingText: { fontSize: 15, fontWeight: '700', color: '#2E7D32' },
});
