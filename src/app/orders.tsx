import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/Header';
import { mockOrders } from '@/data/mockOrders';
import { BrandColors } from '@/constants/theme';
import { fetchOrdersApi, resolveImageUrl } from '@/lib/api';

export default function OrdersScreen() {
  const [orders, setOrders] = useState<any[]>(mockOrders);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchOrdersApi()
      .then(serverOrders => {
        if (mounted && Array.isArray(serverOrders) && serverOrders.length > 0) {
          const mapped = serverOrders.map(o => ({
            id: o.orderNumber || o._id,
            date: o.createdAt ? new Date(o.createdAt).toISOString().split('T')[0] : 'Recent',
            total: o.total || o.totalAmount || 999,
            status: o.status || 'Processing',
            address: `${o.shippingAddress?.line1 || ''}, ${o.shippingAddress?.city || ''}`,
            items: (o.items || []).map((i: any) => ({
              id: i.productId || i.id,
              name: i.name || 'LittleStar Outfit',
              size: i.size || 'Standard',
              quantity: i.quantity || 1,
              price: i.price || 899,
              image: resolveImageUrl(i.image || i.images?.[0]),
            })),
          }));
          setOrders(mapped);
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Delivered':
        return { bg: '#DCFCE7', text: BrandColors.green };
      case 'Shipped':
        return { bg: BrandColors.softBlue, text: BrandColors.blue };
      case 'Processing':
        return { bg: BrandColors.softYellow, text: '#D97706' };
      default:
        return { bg: '#F1F5F9', text: BrandColors.textMuted };
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header title="My Orders" showBack />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.headingRow}>
          <Text style={styles.heading}>Order History</Text>
          <Text style={styles.orderCount}>{orders.length} orders</Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={BrandColors.blue} style={{ marginVertical: 30 }} />
        ) : (
          <View style={styles.ordersList}>
            {orders.map(order => {
              const statusStyle = getStatusColor(order.status);
              return (
                <View key={order.id} style={styles.orderCard}>
                  {/* Order Top Bar */}
                  <View style={styles.orderHeader}>
                    <View>
                      <Text style={styles.orderId}>#{order.id}</Text>
                      <Text style={styles.orderDate}>Ordered on {order.date}</Text>
                    </View>

                    <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                      <Text style={[styles.statusText, { color: statusStyle.text }]}>
                        {order.status}
                      </Text>
                    </View>
                  </View>

                  {/* Items in this Order */}
                  <View style={styles.itemsWrap}>
                    {(order.items || []).map((item: any) => (
                      <View key={`${order.id}-${item.id}`} style={styles.itemRow}>
                        <Image source={{ uri: item.image }} style={styles.itemImage} contentFit="cover" />
                        <View style={styles.itemDetails}>
                          <Text style={styles.itemName} numberOfLines={1}>
                            {item.name}
                          </Text>
                          <Text style={styles.itemMeta}>
                            Size: {item.size} • Qty: {item.quantity}
                          </Text>
                          <Text style={styles.itemPrice}>₹{item.price * item.quantity}</Text>
                        </View>
                      </View>
                    ))}
                  </View>

                  {/* Order Footer */}
                  <View style={styles.orderFooter}>
                    <View style={styles.addressBlock}>
                      <Ionicons name="location-outline" size={14} color={BrandColors.textMuted} />
                      <Text style={styles.addressText} numberOfLines={1}>
                        {order.address}
                      </Text>
                    </View>

                    <View style={styles.totalRow}>
                      <Text style={styles.totalLabel}>Total Paid:</Text>
                      <Text style={styles.totalVal}>₹{order.total}</Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <TouchableOpacity
          style={styles.continueBtn}
          onPress={() => router.push('/(tabs)/shop')}
          activeOpacity={0.85}>
          <Text style={styles.continueBtnText}>Continue Shopping</Text>
          <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
        </TouchableOpacity>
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
    padding: 16,
    paddingBottom: 36,
  },
  headingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  heading: {
    fontSize: 20,
    fontWeight: '900',
    color: BrandColors.text,
  },
  orderCount: {
    fontSize: 13,
    color: BrandColors.textMuted,
    fontWeight: '600',
  },
  ordersList: {
    gap: 14,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  orderId: {
    fontSize: 15,
    fontWeight: '800',
    color: BrandColors.navy,
  },
  orderDate: {
    fontSize: 11,
    color: BrandColors.textMuted,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
  },
  itemsWrap: {
    paddingVertical: 12,
    gap: 10,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemImage: {
    width: 50,
    height: 56,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
  },
  itemDetails: {
    flex: 1,
    marginLeft: 12,
  },
  itemName: {
    fontSize: 13,
    fontWeight: '700',
    color: BrandColors.text,
  },
  itemMeta: {
    fontSize: 11,
    color: BrandColors.textMuted,
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: '800',
    color: BrandColors.navy,
    marginTop: 2,
  },
  orderFooter: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: 6,
  },
  addressBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addressText: {
    fontSize: 11,
    color: BrandColors.textMuted,
    flex: 1,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: BrandColors.text,
  },
  totalVal: {
    fontSize: 16,
    fontWeight: '900',
    color: BrandColors.blue,
  },
  continueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: BrandColors.blue,
    paddingVertical: 14,
    borderRadius: 24,
    marginTop: 24,
  },
  continueBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
});
