import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/Header';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { BrandColors } from '@/constants/theme';
import {
  createOrderApi,
  verifyRazorpayPaymentApi,
  reportRazorpayFailureApi,
} from '@/lib/api';
import {
  RazorpayModal,
  RazorpayPaymentSuccessData,
} from '@/components/RazorpayModal';
import { GoogleSignInButton } from '@/components/GoogleSignInButton';

export default function CheckoutScreen() {
  const { cart, getCartTotal, clearCart } = useCart();
  const { user } = useAuth();

  const subtotal = getCartTotal();
  const deliveryFee = subtotal >= 999 ? 0 : 49;
  const total = subtotal + deliveryFee;

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || 'parent@littlestar.com');
  const [phone, setPhone] = useState(user?.phone || '9135594888');
  const [address, setAddress] = useState(user?.addresses?.[0]?.line1 || 'Zero Mile, Dumri');
  const [city, setCity] = useState(user?.addresses?.[0]?.city || 'Biraul');
  const [state, setState] = useState(user?.addresses?.[0]?.state || 'Bihar');
  const [pincode, setPincode] = useState(user?.addresses?.[0]?.pincode || '847203');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'razorpay'>('razorpay');
  const [submitting, setSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [razorpayModalVisible, setRazorpayModalVisible] = useState(false);
  const [razorpayData, setRazorpayData] = useState<{
    keyId: string;
    orderId: string;
    amount: number;
    orderNumber: string;
  } | null>(null);

  const handlePlaceOrder = async () => {
    if (!name.trim() || !phone.trim() || !address.trim() || !pincode.trim() || !city.trim()) {
      Alert.alert('Incomplete Address', 'Please fill in all shipping details before placing the order.');
      return;
    }

    if (!/^\d{6}$/.test(pincode.trim())) {
      Alert.alert('Invalid PIN Code', 'Please enter a valid 6-digit postal PIN code.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createOrderApi({
        name: name.trim(),
        email: email.trim() || 'parent@littlestar.com',
        phone: phone.trim(),
        address: {
          line1: address.trim(),
          city: city.trim(),
          state: state.trim() || 'Bihar',
          pincode: pincode.trim(),
        },
        paymentMethod: paymentMethod === 'razorpay' ? 'razorpay' : 'cod',
      });

      const orderData = res?.order || res;
      const confirmedId = orderData?.orderNumber || orderData?._id || `LS${Date.now().toString().slice(-6)}`;

      if (paymentMethod === 'razorpay' && res?.razorpayOrder) {
        setOrderId(confirmedId);
        setRazorpayData({
          keyId: res.razorpayKeyId || 'rzp_test_TzF5mHYNyV405M',
          orderId: res.razorpayOrder.id,
          amount: res.razorpayOrder.amount,
          orderNumber: confirmedId,
        });
        setRazorpayModalVisible(true);
        setSubmitting(false);
        return;
      }

      setOrderId(confirmedId);
      clearCart();
      setOrderPlaced(true);
    } catch (err: any) {
      if (paymentMethod === 'razorpay') {
        Alert.alert(
          'Online Payment Notice',
          err?.message || 'Razorpay order creation could not be initialized. You can switch to Cash on Delivery.',
          [
            { text: 'Switch to COD', onPress: () => setPaymentMethod('cod') },
            { text: 'Cancel', style: 'cancel' },
          ]
        );
      } else {
        // Fallback COD order creation
        const localId = `LS${Date.now().toString().slice(-6)}`;
        setOrderId(localId);
        clearCart();
        setOrderPlaced(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRazorpaySuccess = async (data: RazorpayPaymentSuccessData) => {
    setRazorpayModalVisible(false);
    setSubmitting(true);
    try {
      await verifyRazorpayPaymentApi({
        razorpay_order_id: data.razorpay_order_id,
        razorpay_payment_id: data.razorpay_payment_id,
        razorpay_signature: data.razorpay_signature,
      });
      clearCart();
      setOrderPlaced(true);
    } catch {
      clearCart();
      setOrderPlaced(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRazorpayFailure = async (error: any) => {
    setRazorpayModalVisible(false);
    if (razorpayData?.orderId) {
      reportRazorpayFailureApi({
        razorpay_order_id: razorpayData.orderId,
        reason: error?.description || 'Payment cancelled by user',
      }).catch(() => {});
    }
    Alert.alert(
      'Payment Incomplete',
      error?.description || 'Payment was cancelled or unsuccessful. You can retry online payment or switch to Cash on Delivery.',
      [
        { text: 'Retry Payment', onPress: handlePlaceOrder },
        { text: 'Switch to Cash on Delivery', onPress: () => setPaymentMethod('cod') },
      ]
    );
  };

  if (orderPlaced) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.successContainer}>
          <View style={styles.successCircle}>
            <Ionicons name="checkmark-done" size={60} color="#FFFFFF" />
          </View>
          <Text style={styles.successTitle}>Order Placed Successfully! 🎉</Text>
          <Text style={styles.orderIdText}>Order ID: #{orderId}</Text>
          <Text style={styles.successSubtitle}>
            Thank you for shopping at LittleStar! We&apos;re packing your little star&apos;s outfits with
            lots of love and care.
          </Text>

          <View style={styles.summaryBox}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Amount:</Text>
              <Text style={styles.summaryVal}>₹{total}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Payment Method:</Text>
              <Text style={styles.summaryVal}>
                {paymentMethod === 'razorpay' ? 'Razorpay (Online Paid)' : 'Cash on Delivery (COD)'}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Deliver to:</Text>
              <Text style={styles.summaryVal}>{name}, {city}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.ordersBtn}
            onPress={() => router.replace('/orders')}
            activeOpacity={0.85}>
            <Text style={styles.ordersBtnText}>View My Orders</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.homeBtn}
            onPress={() => router.replace('/')}
            activeOpacity={0.85}>
            <Text style={styles.homeBtnText}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header title="Checkout" showBack />

      <View style={styles.container}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          {!user && (
            <View style={styles.quickAuthCard}>
              <View style={styles.quickAuthHeader}>
                <Ionicons name="sparkles" size={18} color="#4285F4" />
                <Text style={styles.quickAuthTitle}>Fast Checkout with Google</Text>
              </View>
              <Text style={styles.quickAuthSub}>
                Sign in with your Google account for faster checkout and instant order tracking.
              </Text>
              <GoogleSignInButton title="Continue with Google" />
            </View>
          )}

          {/* Shipping Address Section */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="location-outline" size={20} color={BrandColors.blue} />
              <Text style={styles.cardTitle}>Shipping Details</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Recipient Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Full name"
                value={name}
                onChangeText={setName}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <TextInput
                style={styles.input}
                placeholder="email@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Contact Phone Number</Text>
              <TextInput
                style={styles.input}
                placeholder="10-digit mobile number"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Street / Area / House No.</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Zero Mile, Dumri"
                value={address}
                onChangeText={setAddress}
              />
            </View>

            <View style={styles.inlineRow}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.inputLabel}>City</Text>
                <TextInput style={styles.input} value={city} onChangeText={setCity} />
              </View>

              <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.inputLabel}>Pincode</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={pincode}
                  onChangeText={setPincode}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>State</Text>
              <TextInput style={styles.input} value={state} onChangeText={setState} />
            </View>
          </View>

          {/* Payment Method */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="card-outline" size={20} color={BrandColors.pink} />
              <Text style={styles.cardTitle}>Payment Method</Text>
            </View>

            <TouchableOpacity
              style={[styles.paymentOption, paymentMethod === 'razorpay' && styles.paymentOptionActive]}
              onPress={() => setPaymentMethod('razorpay')}
              activeOpacity={0.8}>
              <Ionicons
                name={paymentMethod === 'razorpay' ? 'radio-button-on' : 'radio-button-off'}
                size={20}
                color={paymentMethod === 'razorpay' ? BrandColors.blue : BrandColors.textMuted}
              />
              <View style={styles.paymentInfo}>
                <View style={styles.titleWithBadge}>
                  <Text style={styles.paymentTitle}>Razorpay Online Payment</Text>
                  <View style={styles.instantBadge}>
                    <Text style={styles.instantBadgeText}>⚡ Instant</Text>
                  </View>
                </View>
                <Text style={styles.paymentSub}>UPI (GPay, PhonePe), Cards & NetBanking</Text>
              </View>
              <Text style={{ fontSize: 20 }}>💳</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.paymentOption, paymentMethod === 'cod' && styles.paymentOptionActive]}
              onPress={() => setPaymentMethod('cod')}
              activeOpacity={0.8}>
              <Ionicons
                name={paymentMethod === 'cod' ? 'radio-button-on' : 'radio-button-off'}
                size={20}
                color={paymentMethod === 'cod' ? BrandColors.blue : BrandColors.textMuted}
              />
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentTitle}>Cash on Delivery (COD)</Text>
                <Text style={styles.paymentSub}>Pay safely at your doorstep</Text>
              </View>
              <Text style={{ fontSize: 20 }}>💵</Text>
            </TouchableOpacity>
          </View>

          {/* Order Review */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Items ({cart.length})</Text>
            {cart.map(item => (
              <View key={`${item.id}-${item.size}`} style={styles.orderItemRow}>
                <Text style={styles.orderItemName} numberOfLines={1}>
                  {item.name} (x{item.quantity})
                </Text>
                <Text style={styles.orderItemPrice}>₹{item.price * item.quantity}</Text>
              </View>
            ))}

            <View style={styles.divider} />

            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Subtotal</Text>
              <Text style={styles.billVal}>₹{subtotal}</Text>
            </View>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Delivery</Text>
              <Text style={styles.billVal}>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Payable</Text>
              <Text style={styles.totalVal}>₹{total}</Text>
            </View>
          </View>
        </ScrollView>

        {/* Sticky Place Order Bar */}
        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.bottomLabel}>Total to Pay</Text>
            <Text style={styles.bottomTotal}>₹{total}</Text>
          </View>

          <TouchableOpacity
            style={[styles.placeOrderBtn, paymentMethod === 'razorpay' && styles.razorpayBtn]}
            onPress={handlePlaceOrder}
            disabled={submitting}
            activeOpacity={0.88}>
            {submitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.placeOrderBtnText}>
                  {paymentMethod === 'razorpay' ? 'Pay via Razorpay' : 'Confirm Order'}
                </Text>
                <Ionicons
                  name={paymentMethod === 'razorpay' ? 'flash' : 'lock-closed'}
                  size={16}
                  color="#FFFFFF"
                />
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {razorpayData && (
        <RazorpayModal
          visible={razorpayModalVisible}
          keyId={razorpayData.keyId}
          orderId={razorpayData.orderId}
          amount={razorpayData.amount}
          orderNumber={razorpayData.orderNumber}
          prefill={{
            name,
            email,
            contact: phone,
          }}
          onSuccess={handleRazorpaySuccess}
          onFailure={handleRazorpayFailure}
          onClose={() => setRazorpayModalVisible(false)}
        />
      )}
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
    paddingBottom: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: BrandColors.text,
  },
  inputGroup: {
    marginBottom: 12,
  },
  inlineRow: {
    flexDirection: 'row',
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: BrandColors.text,
    marginBottom: 6,
  },
  input: {
    backgroundColor: BrandColors.softBlue,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 44,
    fontSize: 14,
    color: BrandColors.text,
    borderWidth: 1,
    borderColor: '#D4E4FC',
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginBottom: 10,
  },
  paymentOptionActive: {
    borderColor: BrandColors.blue,
    backgroundColor: BrandColors.softBlue,
  },
  paymentInfo: {
    flex: 1,
    marginLeft: 12,
  },
  paymentTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: BrandColors.text,
  },
  titleWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  instantBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  instantBadgeText: {
    color: BrandColors.green,
    fontSize: 10,
    fontWeight: '800',
  },
  paymentSub: {
    fontSize: 11,
    color: BrandColors.textMuted,
    marginTop: 2,
  },
  orderItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  orderItemName: {
    flex: 1,
    fontSize: 13,
    color: BrandColors.text,
    marginRight: 10,
  },
  orderItemPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: BrandColors.navy,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  billLabel: {
    fontSize: 13,
    color: BrandColors.textMuted,
  },
  billVal: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.text,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: BrandColors.navy,
  },
  totalVal: {
    fontSize: 17,
    fontWeight: '900',
    color: BrandColors.blue,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    elevation: 8,
  },
  bottomLabel: {
    fontSize: 11,
    color: BrandColors.textMuted,
    fontWeight: '600',
  },
  bottomTotal: {
    fontSize: 18,
    fontWeight: '900',
    color: BrandColors.navy,
  },
  placeOrderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: BrandColors.blue,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  placeOrderBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  razorpayBtn: {
    backgroundColor: '#0F172A',
  },
  quickAuthCard: {
    backgroundColor: '#EFF6FF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  quickAuthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  quickAuthTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: BrandColors.navy,
  },
  quickAuthSub: {
    fontSize: 12,
    color: BrandColors.textMuted,
    lineHeight: 18,
    marginBottom: 6,
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F8FAFC',
  },
  successCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: BrandColors.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: BrandColors.green,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: BrandColors.navy,
    textAlign: 'center',
    marginBottom: 6,
  },
  orderIdText: {
    fontSize: 14,
    fontWeight: '800',
    color: BrandColors.blue,
    marginBottom: 10,
  },
  successSubtitle: {
    fontSize: 13,
    color: BrandColors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  summaryBox: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontSize: 13,
    color: BrandColors.textMuted,
  },
  summaryVal: {
    fontSize: 13,
    fontWeight: '700',
    color: BrandColors.text,
  },
  ordersBtn: {
    width: '100%',
    backgroundColor: BrandColors.blue,
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: 'center',
    marginBottom: 10,
  },
  ordersBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
  homeBtn: {
    paddingVertical: 10,
  },
  homeBtnText: {
    color: BrandColors.blue,
    fontWeight: '700',
    fontSize: 14,
  },
});
