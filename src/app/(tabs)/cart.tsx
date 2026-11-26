import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/Header';
import { QuantitySelector } from '@/components/QuantitySelector';
import { useCart } from '@/context/CartContext';
import { BrandColors } from '@/constants/theme';
import { resolveImageUrl } from '@/lib/api';

export default function CartScreen() {
  const { cart, removeFromCart, updateQuantity, clearCart, getCartTotal, getCartOriginalTotal } =
    useCart();

  const subtotal = getCartTotal();
  const originalTotal = getCartOriginalTotal();
  const savings = originalTotal - subtotal;
  const isFreeDelivery = subtotal >= 999;
  const deliveryFee = subtotal === 0 ? 0 : isFreeDelivery ? 0 : 49;
  const total = subtotal + deliveryFee;

  const handleClearCart = () => {
    Alert.alert('Clear Cart', 'Are you sure you want to remove all items from your cart?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearCart },
    ]);
  };

  if (cart.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <Header title="My Cart" />
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="bag-handle-outline" size={54} color={BrandColors.blue} />
          </View>
          <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
          <Text style={styles.emptySubtitle}>
            Looks like you haven&apos;t added anything to your cart yet. Explore our charming kids
            collection!
          </Text>
          <TouchableOpacity
            style={styles.shopBtn}
            onPress={() => router.push('/(tabs)/shop')}
            activeOpacity={0.85}>
            <Text style={styles.shopBtnText}>Start Shopping</Text>
            <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header title="My Cart" />

      <View style={styles.container}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          {/* Free Shipping Progress Banner */}
          <View style={styles.deliveryBanner}>
            <Ionicons
              name={isFreeDelivery ? 'checkmark-circle' : 'gift-outline'}
              size={18}
              color={isFreeDelivery ? BrandColors.green : BrandColors.blue}
            />
            <Text style={styles.deliveryText}>
              {isFreeDelivery
                ? 'Yay! You unlocked FREE Delivery! 🎉'
                : `Add ₹${999 - subtotal} more to get FREE Delivery!`}
            </Text>
          </View>

          {/* Cart Header */}
          <View style={styles.listHeader}>
            <Text style={styles.itemCountText}>
              {cart.length} {cart.length === 1 ? 'item' : 'items'} in your cart
            </Text>
            <TouchableOpacity onPress={handleClearCart}>
              <Text style={styles.clearText}>Clear All</Text>
            </TouchableOpacity>
          </View>

          {/* Cart Items */}
          <View style={styles.itemsList}>
            {cart.map(item => (
              <View key={`${item.id}-${item.size}`} style={styles.cartCard}>
                <Image source={{ uri: resolveImageUrl(item.image) }} style={styles.itemImage} contentFit="cover" />

                <View style={styles.itemDetails}>
                  <View style={styles.itemTopRow}>
                    <Text style={styles.itemName} numberOfLines={2}>
                      {item.name}
                    </Text>
                    <TouchableOpacity
                      onPress={() => removeFromCart(item.id, item.size)}
                      style={styles.deleteBtn}>
                      <Ionicons name="trash-outline" size={18} color={BrandColors.red} />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.badgeRow}>
                    <View style={styles.sizeBadge}>
                      <Text style={styles.sizeBadgeText}>Size: {item.size}</Text>
                    </View>
                    <Text style={styles.itemCategory}>{item.category}</Text>
                  </View>

                  <View style={styles.itemBottomRow}>
                    <View style={styles.itemPriceBlock}>
                      <Text style={styles.itemPrice}>₹{item.price * item.quantity}</Text>
                      {item.originalPrice > item.price && (
                        <Text style={styles.itemOriginalPrice}>
                          ₹{item.originalPrice * item.quantity}
                        </Text>
                      )}
                    </View>

                    <QuantitySelector
                      quantity={item.quantity}
                      onIncrease={() => updateQuantity(item.id, item.size, item.quantity + 1)}
                      onDecrease={() => updateQuantity(item.id, item.size, item.quantity - 1)}
                      size="sm"
                    />
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* Bill Summary */}
          <View style={styles.billCard}>
            <Text style={styles.billTitle}>Order Summary</Text>

            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Bag Total</Text>
              <Text style={styles.billValue}>₹{originalTotal}</Text>
            </View>

            {savings > 0 && (
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Bag Discount</Text>
                <Text style={[styles.billValue, styles.savingsText]}>- ₹{savings}</Text>
              </View>
            )}

            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Delivery Fee</Text>
              <Text style={styles.billValue}>
                {deliveryFee === 0 ? (
                  <Text style={styles.freeDeliveryText}>FREE</Text>
                ) : (
                  `₹${deliveryFee}`
                )}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>₹{total}</Text>
            </View>
          </View>
        </ScrollView>

        {/* Sticky Checkout Footer */}
        <View style={styles.checkoutBar}>
          <View>
            <Text style={styles.footerLabel}>Total Amount</Text>
            <Text style={styles.footerTotal}>₹{total}</Text>
          </View>

          <TouchableOpacity
            style={styles.checkoutBtn}
            onPress={() => router.push('/checkout')}
            activeOpacity={0.88}>
            <Text style={styles.checkoutBtnText}>Proceed to Checkout</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 20,
  },
  deliveryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: BrandColors.softBlue,
    padding: 10,
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#D4E4FC',
  },
  deliveryText: {
    fontSize: 12,
    fontWeight: '700',
    color: BrandColors.navy,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemCountText: {
    fontSize: 14,
    fontWeight: '800',
    color: BrandColors.text,
  },
  clearText: {
    fontSize: 12,
    fontWeight: '700',
    color: BrandColors.red,
  },
  itemsList: {
    gap: 12,
  },
  cartCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  itemImage: {
    width: 84,
    height: 96,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  itemDetails: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
  },
  itemTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: BrandColors.text,
    lineHeight: 18,
    marginRight: 6,
  },
  deleteBtn: {
    padding: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 4,
  },
  sizeBadge: {
    backgroundColor: BrandColors.softYellow,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  sizeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: BrandColors.text,
  },
  itemCategory: {
    fontSize: 11,
    fontWeight: '600',
    color: BrandColors.textMuted,
  },
  itemBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  itemPriceBlock: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: BrandColors.navy,
  },
  itemOriginalPrice: {
    fontSize: 11,
    color: BrandColors.textMuted,
    textDecorationLine: 'line-through',
  },
  billCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginTop: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  billTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: BrandColors.text,
    marginBottom: 12,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  billLabel: {
    fontSize: 13,
    color: BrandColors.textMuted,
  },
  billValue: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.text,
  },
  savingsText: {
    color: BrandColors.green,
    fontWeight: '700',
  },
  freeDeliveryText: {
    color: BrandColors.green,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: BrandColors.navy,
  },
  totalValue: {
    fontSize: 17,
    fontWeight: '900',
    color: BrandColors.blue,
  },
  checkoutBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 8,
  },
  footerLabel: {
    fontSize: 11,
    color: BrandColors.textMuted,
    fontWeight: '600',
  },
  footerTotal: {
    fontSize: 18,
    fontWeight: '900',
    color: BrandColors.navy,
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: BrandColors.blue,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    shadowColor: BrandColors.blue,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  checkoutBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    backgroundColor: '#F8FAFC',
  },
  emptyIconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: BrandColors.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: BrandColors.navy,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: BrandColors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  shopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: BrandColors.blue,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  shopBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
});
