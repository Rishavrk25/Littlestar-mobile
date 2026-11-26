import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BrandColors } from '@/constants/theme';

interface QuantitySelectorProps {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
  size?: 'sm' | 'md';
}

export function QuantitySelector({
  quantity,
  onIncrease,
  onDecrease,
  size = 'md',
}: QuantitySelectorProps) {
  const isSm = size === 'sm';

  return (
    <View style={[styles.container, isSm && styles.containerSm]}>
      <TouchableOpacity
        style={[styles.btn, isSm && styles.btnSm]}
        onPress={onDecrease}
        activeOpacity={0.7}
        accessibilityLabel="Decrease quantity">
        <Ionicons name="remove" size={isSm ? 14 : 18} color={BrandColors.navy} />
      </TouchableOpacity>
      <Text style={[styles.count, isSm && styles.countSm]}>{quantity}</Text>
      <TouchableOpacity
        style={[styles.btn, isSm && styles.btnSm]}
        onPress={onIncrease}
        activeOpacity={0.7}
        accessibilityLabel="Increase quantity">
        <Ionicons name="add" size={isSm ? 14 : 18} color={BrandColors.navy} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BrandColors.softBlue,
    borderRadius: 24,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: '#D4E4FC',
  },
  containerSm: {
    borderRadius: 18,
    paddingHorizontal: 2,
    paddingVertical: 1,
  },
  btn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  btnSm: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  count: {
    minWidth: 26,
    textAlign: 'center',
    fontWeight: '700',
    color: BrandColors.text,
    fontSize: 15,
  },
  countSm: {
    minWidth: 20,
    fontSize: 13,
  },
});
