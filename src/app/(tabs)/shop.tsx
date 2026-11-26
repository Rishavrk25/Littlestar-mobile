import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/Header';
import { ProductCard } from '@/components/ProductCard';
import { products as initialProducts } from '@/data/products';
import { BrandColors } from '@/constants/theme';
import { fetchProducts } from '@/lib/api';
import { Product } from '@/types';

const { width } = Dimensions.get('window');
const cardWidth = (width - 44) / 2;

const CATEGORIES = ['All', 'Girls', 'Boys', 'Baby'];
const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured' },
  { id: 'price_low', label: 'Price: Low to High' },
  { id: 'price_high', label: 'Price: High to Low' },
  { id: 'rating', label: 'Highest Rated' },
];

export default function ShopScreen() {
  const params = useLocalSearchParams<{ category?: string; age?: string; occasion?: string }>();

  const [allProducts, setAllProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>(
    params.category ? params.category : 'All'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSort, setSelectedSort] = useState('featured');

  useEffect(() => {
    let mounted = true;
    fetchProducts({ limit: 100 })
      .then(res => {
        if (mounted && res.items.length > 0) {
          setAllProducts(res.items);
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

  const filteredProducts = useMemo(() => {
    let list = [...allProducts];

    // Filter by Category
    if (selectedCategory !== 'All') {
      list = list.filter(
        p => p.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags?.some(t => t.toLowerCase().includes(q))
      );
    }

    // Filter by Age Group from params
    if (params.age) {
      list = list.filter(p => p.ageRange?.includes(params.age as string));
    }

    // Filter by Occasion from params
    if (params.occasion) {
      list = list.filter(
        p => p.occasion?.toLowerCase() === (params.occasion as string).toLowerCase()
      );
    }

    // Sort
    if (selectedSort === 'price_low') {
      list.sort((a, b) => a.price - b.price);
    } else if (selectedSort === 'price_high') {
      list.sort((a, b) => b.price - a.price);
    } else if (selectedSort === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [allProducts, selectedCategory, searchQuery, selectedSort, params.age, params.occasion]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header />

      <View style={styles.container}>
        {/* Search Bar */}
        <View style={styles.searchWrapper}>
          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color={BrandColors.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search frocks, shirts, rompers..."
              placeholderTextColor={BrandColors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={18} color={BrandColors.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Category Filter Pills */}
        <View style={styles.categoryScrollWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryPills}>
            {CATEGORIES.map(cat => {
              const isActive = selectedCategory.toLowerCase() === cat.toLowerCase();
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.pill, isActive && styles.pillActive]}
                  onPress={() => setSelectedCategory(cat)}
                  activeOpacity={0.8}>
                  <Text style={[styles.pillText, isActive && styles.pillTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Sort Options Bar */}
        <View style={styles.sortBar}>
          <Text style={styles.countText}>
            {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
          </Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sortList}>
            {SORT_OPTIONS.map(opt => {
              const isSelected = selectedSort === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[styles.sortChip, isSelected && styles.sortChipActive]}
                  onPress={() => setSelectedSort(opt.id)}>
                  <Text style={[styles.sortChipText, isSelected && styles.sortChipTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={BrandColors.blue} style={{ marginTop: 40 }} />
        ) : (
          /* Products Grid */
          <FlatList
            data={filteredProducts}
            keyExtractor={item => String(item.id)}
            numColumns={2}
            columnWrapperStyle={styles.columnWrapper}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <ProductCard product={item} cardWidth={cardWidth} />
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyEmoji}>🔍</Text>
                <Text style={styles.emptyTitle}>No products found</Text>
                <Text style={styles.emptySubtitle}>
                  Try adjusting your search or category filters.
                </Text>
                <TouchableOpacity
                  style={styles.resetBtn}
                  onPress={() => {
                    setSelectedCategory('All');
                    setSearchQuery('');
                    setSelectedSort('featured');
                  }}>
                  <Text style={styles.resetBtnText}>Clear All Filters</Text>
                </TouchableOpacity>
              </View>
            }
          />
        )}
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
  searchWrapper: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BrandColors.softBlue,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: BrandColors.text,
    height: '100%',
  },
  categoryScrollWrapper: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  categoryPills: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 8,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
  },
  pillActive: {
    backgroundColor: BrandColors.blue,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '700',
    color: BrandColors.textMuted,
  },
  pillTextActive: {
    color: '#FFFFFF',
  },
  sortBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
    color: BrandColors.textMuted,
    marginRight: 12,
  },
  sortList: {
    gap: 6,
  },
  sortChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sortChipActive: {
    borderColor: BrandColors.blue,
    backgroundColor: BrandColors.softBlue,
  },
  sortChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: BrandColors.textMuted,
  },
  sortChipTextActive: {
    color: BrandColors.blue,
    fontWeight: '800',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 32,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  emptyContainer: {
    paddingTop: 60,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: BrandColors.text,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 13,
    color: BrandColors.textMuted,
    textAlign: 'center',
    marginBottom: 16,
  },
  resetBtn: {
    backgroundColor: BrandColors.blue,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 20,
  },
  resetBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
});
