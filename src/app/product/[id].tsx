import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/Header';
import { Rating } from '@/components/Rating';
import { QuantitySelector } from '@/components/QuantitySelector';
import { ProductCard } from '@/components/ProductCard';
import { products as initialProducts } from '@/data/products';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { BrandColors } from '@/constants/theme';
import { fetchProductById, resolveImageUrl } from '@/lib/api';
import { Product } from '@/types';

const { width } = Dimensions.get('window');
const relatedCardWidth = (width - 44) / 2;

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const initial = initialProducts.find(p => String(p.id) === String(id)) || initialProducts[0];

  const [product, setProduct] = useState<Product>(initial);
  const [loading, setLoading] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>(
    initial.sizes && initial.sizes.length > 0 ? initial.sizes[0] : 'Standard'
  );
  const [selectedColor, setSelectedColor] = useState<string>(
    initial.colors && initial.colors.length > 0 ? initial.colors[0] : 'Default'
  );
  const [quantity, setQuantity] = useState(1);

  const { addToCart } = useCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();

  useEffect(() => {
    let mounted = true;
    if (id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(true);
      fetchProductById(String(id))
        .then(p => {
          if (mounted && p) {
            setProduct(p);
            if (p.sizes && p.sizes.length > 0) setSelectedSize(p.sizes[0]);
            if (p.colors && p.colors.length > 0) setSelectedColor(p.colors[0]);
          }
        })
        .finally(() => {
          if (mounted) setLoading(false);
        });
    }
    return () => {
      mounted = false;
    };
  }, [id]);

  const inWishlist = isInWishlist(product.id);

  const handleToggleWishlist = () => {
    if (inWishlist) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const handleAddToCart = () => {
    addToCart(product, selectedSize, selectedColor, quantity);
    Alert.alert('Added to Cart! 🛍️', `${product.name} (Size: ${selectedSize}) added to your bag.`, [
      { text: 'Keep Shopping', style: 'cancel' },
      { text: 'View Bag', onPress: () => router.push('/(tabs)/cart') },
    ]);
  };

  const handleBuyNow = () => {
    addToCart(product, selectedSize, selectedColor, quantity);
    router.push('/checkout');
  };

  const relatedProducts = initialProducts
    .filter(p => p.category === product.category && String(p.id) !== String(product.id))
    .slice(0, 4);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header title={product.name} showBack />

      <View style={styles.container}>
        {loading ? (
          <ActivityIndicator size="large" color={BrandColors.blue} style={{ marginTop: 40 }} />
        ) : (
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}>
            {/* Main Hero Image */}
            <View style={styles.heroImageContainer}>
              <Image
                source={{ uri: resolveImageUrl(product.images[selectedImageIndex] || product.images[0]) }}
                style={styles.heroImage}
                contentFit="cover"
                transition={200}
              />

              {product.discount > 0 && (
                <View style={styles.discountBadge}>
                  <Text style={styles.discountBadgeText}>{product.discount}% OFF</Text>
                </View>
              )}

              <TouchableOpacity
                style={styles.wishlistFloatBtn}
                onPress={handleToggleWishlist}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                activeOpacity={0.8}>
                <Ionicons
                  name={inWishlist ? 'heart' : 'heart-outline'}
                  size={22}
                  color={inWishlist ? BrandColors.pink : BrandColors.textMuted}
                />
              </TouchableOpacity>
            </View>

            {/* Image Thumbnails Carousel */}
            {product.images.length > 1 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbScroll}>
                {product.images.map((img, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={[styles.thumbWrap, selectedImageIndex === idx && styles.thumbWrapActive]}
                    onPress={() => setSelectedImageIndex(idx)}>
                    <Image source={{ uri: resolveImageUrl(img) }} style={styles.thumbImg} contentFit="cover" />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            {/* Product Info */}
            <View style={styles.contentWrap}>
              <View style={styles.badgeRow}>
                <Text style={styles.categoryBadge}>{product.category}</Text>
                {product.subCategory && (
                  <Text style={styles.subCategoryBadge}>{product.subCategory}</Text>
                )}
                <Rating rating={product.rating} reviews={product.reviews} size={14} />
              </View>

              <Text style={styles.title}>{product.name}</Text>

              {/* Price Row */}
              <View style={styles.priceRow}>
                <Text style={styles.price}>₹{product.price}</Text>
                {product.originalPrice > product.price && (
                  <Text style={styles.originalPrice}>₹{product.originalPrice}</Text>
                )}
                {product.discount > 0 && (
                  <View style={styles.savingsPill}>
                    <Text style={styles.savingsPillText}>
                      Save ₹{product.originalPrice - product.price}
                    </Text>
                  </View>
                )}
              </View>
              <Text style={styles.taxInfo}>Inclusive of all taxes</Text>

              <View style={styles.divider} />

              {/* Size Selector */}
              {product.sizes && product.sizes.length > 0 && (
                <View style={styles.sectionBlock}>
                  <View style={styles.sectionLabelRow}>
                    <Text style={styles.sectionLabel}>Select Size</Text>
                    <TouchableOpacity
                      onPress={() =>
                        Alert.alert(
                          'Size Guide',
                          '• 2-3Y: Height 92-98 cm\n• 3-4Y: Height 98-104 cm\n• 4-5Y: Height 104-110 cm\n• 5-6Y: Height 110-116 cm\n• 6-7Y: Height 116-122 cm'
                        )
                      }>
                      <Text style={styles.sizeGuideLink}>📏 Size Guide</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.chipsRow}>
                    {product.sizes.map(size => {
                      const isSelected = selectedSize === size;
                      return (
                        <TouchableOpacity
                          key={size}
                          style={[styles.sizeChip, isSelected && styles.sizeChipActive]}
                          onPress={() => setSelectedSize(size)}>
                          <Text style={[styles.sizeChipText, isSelected && styles.sizeChipTextActive]}>
                            {size}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* Color Selector */}
              {product.colors && product.colors.length > 0 && (
                <View style={styles.sectionBlock}>
                  <Text style={styles.sectionLabel}>Select Color</Text>
                  <View style={styles.chipsRow}>
                    {product.colors.map(color => {
                      const isSelected = selectedColor === color;
                      return (
                        <TouchableOpacity
                          key={color}
                          style={[styles.colorChip, isSelected && styles.colorChipActive]}
                          onPress={() => setSelectedColor(color)}>
                          <Text style={[styles.colorChipText, isSelected && styles.colorChipTextActive]}>
                            {color}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* Quantity */}
              <View style={styles.quantityRow}>
                <Text style={styles.sectionLabel}>Quantity</Text>
                <QuantitySelector
                  quantity={quantity}
                  onIncrease={() => setQuantity(q => q + 1)}
                  onDecrease={() => setQuantity(q => Math.max(1, q - 1))}
                />
              </View>

              <View style={styles.divider} />

              {/* Description */}
              <View style={styles.sectionBlock}>
                <Text style={styles.sectionLabel}>Product Description</Text>
                <Text style={styles.description}>{product.description}</Text>
              </View>

              {/* Product Highlights */}
              <View style={styles.featuresCard}>
                <View style={styles.featureItem}>
                  <Ionicons name="sparkles" size={16} color={BrandColors.yellow} />
                  <Text style={styles.featureText}>
                    Material: <Text style={styles.featureBold}>{product.material || '100% Cotton'}</Text>
                  </Text>
                </View>
                <View style={styles.featureItem}>
                  <Ionicons name="calendar-outline" size={16} color={BrandColors.blue} />
                  <Text style={styles.featureText}>
                    Age Range: <Text style={styles.featureBold}>{product.ageRange} Years</Text>
                  </Text>
                </View>
                <View style={styles.featureItem}>
                  <Ionicons name="airplane-outline" size={16} color={BrandColors.green} />
                  <Text style={styles.featureText}>Free shipping on orders above ₹999</Text>
                </View>
                <View style={styles.featureItem}>
                  <Ionicons name="repeat-outline" size={16} color={BrandColors.pink} />
                  <Text style={styles.featureText}>7-day hassle-free exchange & returns</Text>
                </View>
              </View>

              {/* Related Products */}
              {relatedProducts.length > 0 && (
                <View style={styles.relatedSection}>
                  <Text style={styles.relatedTitle}>You Might Also Love 💕</Text>
                  <View style={styles.relatedGrid}>
                    {relatedProducts.map(rel => (
                      <ProductCard key={rel.id} product={rel} cardWidth={relatedCardWidth} />
                    ))}
                  </View>
                </View>
              )}
            </View>
          </ScrollView>
        )}

        {/* Sticky Action Footer */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={styles.cartBtn}
            onPress={handleAddToCart}
            activeOpacity={0.85}>
            <Ionicons name="bag-add-outline" size={20} color={BrandColors.blue} />
            <Text style={styles.cartBtnText}>Add to Bag</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.buyNowBtn}
            onPress={handleBuyNow}
            activeOpacity={0.88}>
            <Text style={styles.buyNowBtnText}>Buy Now</Text>
            <Ionicons name="flash" size={18} color="#FFFFFF" />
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
    paddingBottom: 24,
  },
  heroImageContainer: {
    position: 'relative',
    width: '100%',
    height: 380,
    backgroundColor: '#FFFFFF',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: BrandColors.pink,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },
  discountBadgeText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
  },
  wishlistFloatBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  thumbScroll: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  thumbWrap: {
    width: 64,
    height: 64,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  thumbWrapActive: {
    borderColor: BrandColors.blue,
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  contentWrap: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    marginTop: 8,
    borderRadius: 20,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  categoryBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: BrandColors.blue,
    backgroundColor: BrandColors.softBlue,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    textTransform: 'uppercase',
  },
  subCategoryBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: BrandColors.pink,
    backgroundColor: BrandColors.softPink,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: BrandColors.text,
    lineHeight: 26,
    marginBottom: 10,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  price: {
    fontSize: 24,
    fontWeight: '900',
    color: BrandColors.navy,
  },
  originalPrice: {
    fontSize: 16,
    color: BrandColors.textMuted,
    textDecorationLine: 'line-through',
  },
  savingsPill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  savingsPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: BrandColors.green,
  },
  taxInfo: {
    fontSize: 11,
    color: BrandColors.textMuted,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 16,
  },
  sectionBlock: {
    marginBottom: 16,
  },
  sectionLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: BrandColors.text,
    marginBottom: 8,
  },
  sizeGuideLink: {
    fontSize: 12,
    fontWeight: '700',
    color: BrandColors.blue,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sizeChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  sizeChipActive: {
    borderColor: BrandColors.blue,
    backgroundColor: BrandColors.softBlue,
  },
  sizeChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: BrandColors.text,
  },
  sizeChipTextActive: {
    color: BrandColors.blue,
    fontWeight: '800',
  },
  colorChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  colorChipActive: {
    borderColor: BrandColors.navy,
    backgroundColor: BrandColors.softYellow,
  },
  colorChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: BrandColors.text,
  },
  colorChipTextActive: {
    fontWeight: '800',
    color: BrandColors.navy,
  },
  quantityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  description: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
  },
  featuresCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 14,
    gap: 10,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontSize: 12,
    color: BrandColors.text,
  },
  featureBold: {
    fontWeight: '800',
  },
  relatedSection: {
    marginTop: 24,
  },
  relatedTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: BrandColors.text,
    marginBottom: 12,
  },
  relatedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  bottomBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    gap: 12,
  },
  cartBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 48,
    borderRadius: 24,
    backgroundColor: BrandColors.softBlue,
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
  },
  cartBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: BrandColors.blue,
  },
  buyNowBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 48,
    borderRadius: 24,
    backgroundColor: BrandColors.blue,
    shadowColor: BrandColors.blue,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  buyNowBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
