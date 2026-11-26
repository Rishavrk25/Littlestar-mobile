import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/Header';
import { ProductCard } from '@/components/ProductCard';
import { products as initialProducts } from '@/data/products';
import { categories, ageGroups, occasions } from '@/data/categories';
import { BrandColors } from '@/constants/theme';
import { fetchProducts } from '@/lib/api';
import { Product } from '@/types';

const { width } = Dimensions.get('window');
const cardWidth = (width - 44) / 2;

export default function HomeScreen() {
  const [productList, setProductList] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchProducts({ limit: 100 })
      .then(res => {
        if (mounted && res.items.length > 0) {
          setProductList(res.items);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const featuredProducts = productList.filter(p => p.featured).slice(0, 6);
  const newArrivals = productList.filter(p => p.newArrival || Number(p.id) > 10).slice(0, 6);

  const handleCategoryPress = (categoryName: string) => {
    router.push({
      pathname: '/(tabs)/shop',
      params: { category: categoryName },
    });
  };

  const handleAgePress = (ageId: string) => {
    router.push({
      pathname: '/(tabs)/shop',
      params: { age: ageId },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Top Header */}
      <Header />

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {/* Announcement Bar */}
        <View style={styles.announcementBar}>
          <Text style={styles.announcementText}>
            🚚 Free shipping across India on orders above ₹999 ✨
          </Text>
        </View>

        {/* Hero Banner */}
        <View style={styles.heroCard}>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>NEW FESTIVE 2026 COLLECTION</Text>
          </View>
          <Text style={styles.heroTitle}>Playful Styles for Little Stars ⭐</Text>
          <Text style={styles.heroSubtitle}>
            Super-soft cotton frocks, gentleman shirts & cozy baby rompers crafted with love.
          </Text>
          <View style={styles.heroActions}>
            <TouchableOpacity
              style={styles.shopNowBtn}
              onPress={() => router.push('/(tabs)/shop')}
              activeOpacity={0.85}>
              <Text style={styles.shopNowText}>Explore Collection</Text>
              <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Shop by Category */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Shop by Category</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/shop')}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.categoryGrid}>
            {categories.map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryCard, { backgroundColor: cat.color }]}
                onPress={() => handleCategoryPress(cat.name)}
                activeOpacity={0.85}>
                <Image
                  source={{ uri: cat.image }}
                  style={styles.categoryImage}
                  contentFit="cover"
                  transition={200}
                />
                <View style={styles.categoryOverlay}>
                  <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
                  <Text style={[styles.categoryName, { color: cat.accentColor }]}>
                    {cat.name}
                  </Text>
                  <Text style={styles.categorySub}>{cat.name === 'Baby' ? '0–2 yrs' : '2–14 yrs'}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Age Groups Filter */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shop by Age</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.ageScroll}>
            {ageGroups.map(age => (
              <TouchableOpacity
                key={age.id}
                style={[styles.ageCard, { backgroundColor: age.color }]}
                onPress={() => handleAgePress(age.id)}
                activeOpacity={0.8}>
                <Text style={styles.ageEmoji}>{age.emoji}</Text>
                <Text style={styles.ageLabel}>{age.label}</Text>
                <Text style={styles.ageDesc}>{age.description}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Featured Products */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Bestsellers & Favorites 🔥</Text>
              <Text style={styles.sectionSubtitle}>Loved by over 10,000+ parents</Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/(tabs)/shop')}>
              <Text style={styles.seeAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color={BrandColors.blue} style={{ marginVertical: 20 }} />
          ) : (
            <View style={styles.productsGrid}>
              {featuredProducts.map(product => (
                <ProductCard key={product.id} product={product} cardWidth={cardWidth} />
              ))}
            </View>
          )}
        </View>

        {/* Occasions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shop by Occasion ✨</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.occasionScroll}>
            {occasions.map(occ => (
              <TouchableOpacity
                key={occ.id}
                style={styles.occasionCard}
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/shop',
                    params: { occasion: occ.name },
                  })
                }
                activeOpacity={0.85}>
                <Image
                  source={{ uri: occ.image }}
                  style={styles.occasionImage}
                  contentFit="cover"
                />
                <View style={styles.occasionBadge}>
                  <Text style={styles.occasionEmoji}>{occ.emoji}</Text>
                  <Text style={styles.occasionName}>{occ.name}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* New Arrivals */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Fresh Drops 🌟</Text>
              <Text style={styles.sectionSubtitle}>Just added to the store</Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/(tabs)/shop')}>
              <Text style={styles.seeAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.productsGrid}>
            {newArrivals.map(product => (
              <ProductCard key={product.id} product={product} cardWidth={cardWidth} />
            ))}
          </View>
        </View>

        {/* Trust Badges */}
        <View style={styles.trustSection}>
          <View style={styles.trustItem}>
            <Ionicons name="leaf-outline" size={24} color={BrandColors.blue} />
            <Text style={styles.trustTitle}>100% Gentle Cotton</Text>
            <Text style={styles.trustDesc}>Safe for sensitive baby skin</Text>
          </View>
          <View style={styles.trustItem}>
            <Ionicons name="sync-outline" size={24} color={BrandColors.pink} />
            <Text style={styles.trustTitle}>Easy 7-Day Returns</Text>
            <Text style={styles.trustDesc}>Hassle-free size exchange</Text>
          </View>
          <View style={styles.trustItem}>
            <Ionicons name="shield-checkmark-outline" size={24} color={BrandColors.gold} />
            <Text style={styles.trustTitle}>Secure COD & UPI</Text>
            <Text style={styles.trustDesc}>Pay on doorstep or online</Text>
          </View>
        </View>
      </ScrollView>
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
  scrollContent: {
    paddingBottom: 28,
  },
  announcementBar: {
    backgroundColor: BrandColors.softPink,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#FCE7F3',
  },
  announcementText: {
    fontSize: 11,
    fontWeight: '700',
    color: BrandColors.pink,
    textAlign: 'center',
  },
  heroCard: {
    margin: 16,
    padding: 20,
    backgroundColor: BrandColors.navy,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: BrandColors.navy,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: BrandColors.pink,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 10,
  },
  heroBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 28,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 13,
    color: '#CBD5E1',
    lineHeight: 18,
    marginBottom: 16,
  },
  heroActions: {
    flexDirection: 'row',
  },
  shopNowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: BrandColors.yellow,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
  },
  shopNowText: {
    color: BrandColors.navy,
    fontWeight: '800',
    fontSize: 13,
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: BrandColors.text,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: BrandColors.textMuted,
    marginTop: 2,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: BrandColors.blue,
  },
  categoryGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  categoryCard: {
    flex: 1,
    height: 150,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  categoryImage: {
    width: '100%',
    height: 90,
  },
  categoryOverlay: {
    padding: 8,
    alignItems: 'center',
  },
  categoryEmoji: {
    fontSize: 16,
    marginTop: -16,
    backgroundColor: '#FFFFFF',
    width: 28,
    height: 28,
    borderRadius: 14,
    textAlign: 'center',
    lineHeight: 26,
    elevation: 2,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
  },
  categorySub: {
    fontSize: 10,
    color: BrandColors.textMuted,
    fontWeight: '600',
  },
  ageScroll: {
    marginTop: 12,
  },
  ageCard: {
    width: 110,
    padding: 12,
    borderRadius: 16,
    marginRight: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  ageEmoji: {
    fontSize: 22,
    marginBottom: 4,
  },
  ageLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: BrandColors.text,
  },
  ageDesc: {
    fontSize: 10,
    color: BrandColors.textMuted,
    marginTop: 2,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  occasionScroll: {
    marginTop: 12,
  },
  occasionCard: {
    width: 140,
    height: 130,
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 12,
    position: 'relative',
  },
  occasionImage: {
    width: '100%',
    height: '100%',
  },
  occasionBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  occasionEmoji: {
    fontSize: 13,
  },
  occasionName: {
    fontSize: 11,
    fontWeight: '700',
    color: BrandColors.navy,
  },
  trustSection: {
    marginTop: 24,
    marginHorizontal: 16,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trustItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  trustTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: BrandColors.text,
    textAlign: 'center',
    marginTop: 6,
  },
  trustDesc: {
    fontSize: 9,
    color: BrandColors.textMuted,
    textAlign: 'center',
    marginTop: 2,
  },
});
