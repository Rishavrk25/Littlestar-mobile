import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { BrandColors } from '@/constants/theme';

export interface RazorpayPaymentSuccessData {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface RazorpayModalProps {
  visible: boolean;
  keyId: string;
  orderId: string;
  amount: number; // in paise (e.g. 99900 for ₹999)
  currency?: string;
  orderNumber: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  onSuccess: (data: RazorpayPaymentSuccessData) => void;
  onFailure: (error: any) => void;
  onClose: () => void;
}

export function RazorpayModal({
  visible,
  keyId,
  orderId,
  amount,
  currency = 'INR',
  orderNumber,
  prefill,
  onSuccess,
  onFailure,
  onClose,
}: RazorpayModalProps) {
  if (!visible) return null;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
        <style>
          * { box-sizing: border-box; }
          body {
            margin: 0;
            padding: 0;
            background: #F8FAFC;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            color: #0F172A;
          }
          .loader {
            text-align: center;
            padding: 24px;
          }
          .spinner {
            width: 44px;
            height: 44px;
            border: 4px solid #E2E8F0;
            border-top-color: #1239B8;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
            margin: 0 auto 16px;
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
          .title {
            font-size: 16px;
            font-weight: 700;
            margin-bottom: 4px;
          }
          .sub {
            font-size: 13px;
            color: #64748B;
          }
        </style>
        <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
      </head>
      <body>
        <div class="loader">
          <div class="spinner"></div>
          <div class="title">Securing Payment Gateway...</div>
          <div class="sub">Razorpay • 100% Encrypted & Safe</div>
        </div>

        <script>
          function initRazorpay() {
            if (typeof Razorpay === 'undefined') {
              setTimeout(initRazorpay, 200);
              return;
            }

            var options = {
              key: "${keyId}",
              amount: "${amount}",
              currency: "${currency}",
              name: "LittleStar Kids Wear",
              description: "Order #${orderNumber}",
              order_id: "${orderId}",
              prefill: {
                name: "${prefill.name.replace(/"/g, '\\"')}",
                email: "${prefill.email.replace(/"/g, '\\"')}",
                contact: "${prefill.contact.replace(/"/g, '\\"')}"
              },
              theme: {
                color: "#1239B8"
              },
              handler: function(response) {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                  type: 'PAYMENT_SUCCESS',
                  data: {
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature
                  }
                }));
              },
              modal: {
                ondismiss: function() {
                  window.ReactNativeWebView.postMessage(JSON.stringify({
                    type: 'PAYMENT_CANCELLED'
                  }));
                }
              }
            };

            var rzp = new Razorpay(options);
            rzp.on('payment.failed', function(resp) {
              window.ReactNativeWebView.postMessage(JSON.stringify({
                type: 'PAYMENT_FAILED',
                error: resp.error || { description: 'Payment failed' }
              }));
            });

            rzp.open();
          }

          setTimeout(initRazorpay, 400);
        </script>
      </body>
    </html>
  `;

  const handleMessage = (event: any) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'PAYMENT_SUCCESS') {
        onSuccess(msg.data);
      } else if (msg.type === 'PAYMENT_FAILED') {
        onFailure(msg.error);
      } else if (msg.type === 'PAYMENT_CANCELLED') {
        onFailure({ description: 'Payment cancelled by user.' });
      }
    } catch {}
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.badgeRow}>
            <Ionicons name="shield-checkmark" size={18} color={BrandColors.blue} />
            <Text style={styles.headerTitle}>Razorpay Secure Checkout</Text>
          </View>

          <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
            <Ionicons name="close" size={24} color={BrandColors.navy} />
          </TouchableOpacity>
        </View>

        {/* WebView */}
        <WebView
          source={{ html: htmlContent, baseUrl: 'https://checkout.razorpay.com' }}
          onMessage={handleMessage}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          renderLoading={() => (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="large" color={BrandColors.blue} />
              <Text style={styles.loadingText}>Connecting to Razorpay...</Text>
            </View>
          )}
          style={styles.webview}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: BrandColors.navy,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  webview: {
    flex: 1,
  },
  loadingWrap: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '600',
    color: BrandColors.textMuted,
  },
});
