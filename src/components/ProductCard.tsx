import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Product } from '@/types';
import { BrandColors } from '@/constants/theme';
import { resolveImageUrl } from '@/lib/api';
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';
import { Rating } from './Rating';

interface ProductCardProps {
  product: Product;
  cardWidth?: number;
}

export function ProductCard({ product, cardWidth }: ProductCardProps) {
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const inWishlist = isInWishlist(product.id);

  const handlePress = () => {
    router.push({
      pathname: '/product/[id]',
      params: { id: String(product.id) },
    });
  };

  const handleToggleWishlist = () => {
    if (inWishlist) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const handleAddToCart = () => {
    const size = product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Standard';
    const color = product.colors && product.colors.length > 0 ? product.colors[0] : 'Default';
    addToCart(product, size, color, 1);
  };

  return (
    <TouchableOpacity
      style={[styles.card, cardWidth ? { width: cardWidth } : styles.defaultWidth]}
      activeOpacity={0.88}
      onPress={handlePress}>
      {/* Image container */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: resolveImageUrl(product.images[0]) }}
          style={styles.image}
          contentFit="cover"
          transition={250}
        />

        {/* Discount badge */}
        {product.discount > 0 && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{product.discount}% OFF</Text>
          </View>
        )}

        {/* Wishlist button */}
        <TouchableOpacity
          style={styles.wishlistBtn}
          onPress={handleToggleWishlist}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          activeOpacity={0.7}
          accessibilityLabel={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}>
          <Ionicons
            name={inWishlist ? 'heart' : 'heart-outline'}
            size={18}
            color={inWishlist ? BrandColors.pink : BrandColors.textMuted}
          />
        </TouchableOpacity>
      </View>

      {/* Info container */}
      <View style={styles.info}>
        <View style={styles.metaRow}>
          <Text style={styles.category}>{product.category}</Text>
          <Rating rating={product.rating} size={12} showReviews={false} />
        </View>

        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>

        <View style={styles.priceRow}>
          <View style={styles.priceBlock}>
            <Text style={styles.price}>₹{product.price}</Text>
            {product.originalPrice > product.price && (
              <Text style={styles.originalPrice}>₹{product.originalPrice}</Text>
            )}
          </View>

          <TouchableOpacity
            style={styles.addBtn}
            onPress={handleAddToCart}
            activeOpacity={0.75}
            accessibilityLabel="Add to cart">
            <Ionicons name="bag-add" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  defaultWidth: {
    flex: 1,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#1239B8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    marginBottom: 14,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 190,
    backgroundColor: '#F8FAFC',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: BrandColors.pink,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  wishlistBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  info: {
    padding: 12,
    gap: 6,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  category: {
    fontSize: 11,
    fontWeight: '700',
    color: BrandColors.blue,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  name: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.text,
    lineHeight: 18,
    minHeight: 36,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  priceBlock: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    color: BrandColors.navy,
  },
  originalPrice: {
    fontSize: 12,
    color: BrandColors.textMuted,
    textDecorationLine: 'line-through',
  },
  addBtn: {
    backgroundColor: BrandColors.blue,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: BrandColors.blue,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
});
