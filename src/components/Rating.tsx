import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BrandColors } from '@/constants/theme';

interface RatingProps {
  rating: number;
  reviews?: number;
  size?: number;
  showReviews?: boolean;
}

export function Rating({ rating, reviews, size = 14, showReviews = true }: RatingProps) {
  return (
    <View style={styles.container}>
      <Ionicons name="star" size={size} color={BrandColors.gold} />
      <Text style={[styles.text, { fontSize: size }]}>{rating.toFixed(1)}</Text>
      {showReviews && reviews !== undefined && (
        <Text style={[styles.reviews, { fontSize: size - 2 }]}>({reviews})</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  text: {
    fontWeight: '700',
    color: BrandColors.text,
  },
  reviews: {
    color: BrandColors.textMuted,
  },
});
