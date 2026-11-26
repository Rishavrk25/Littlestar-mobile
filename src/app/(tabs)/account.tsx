import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/Header';
import { GoogleSignInButton } from '@/components/GoogleSignInButton';
import { useAuth } from '@/context/AuthContext';
import { BrandColors } from '@/constants/theme';

export default function AccountScreen() {
  const { user, login, register, logout, isAuthenticated } = useAuth();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);

  const handleAuthSubmit = async () => {
    if (!email.trim()) {
      Alert.alert('Required', 'Please enter your email');
      return;
    }
    setSubmitting(true);
    try {
      if (isRegisterMode) {
        if (!name.trim()) {
          Alert.alert('Required', 'Please enter your full name');
          setSubmitting(false);
          return;
        }
        await register(name, email, phone || '9135594888', password);
        Alert.alert('Welcome!', 'Your LittleStar account has been created.');
      } else {
        await login(email, password);
        Alert.alert('Welcome back!', 'Logged in successfully.');
      }
    } catch {
      Alert.alert('Notice', 'Signed in locally.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setSubmitting(true);
    try {
      await login('parent@littlestar.com', 'Password@123');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header title="My Account" />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {isAuthenticated && user ? (
          /* Profile Card */
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user.avatar || 'U'}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.userName}>{user.name}</Text>
              <Text style={styles.userEmail}>{user.email}</Text>
              <Text style={styles.userPhone}>📱 {user.phone}</Text>
            </View>
          </View>
        ) : (
          /* Login / Register Card */
          <View style={styles.authCard}>
            <View style={styles.authHeader}>
              <Text style={styles.authTitle}>
                {isRegisterMode ? 'Create LittleStar Account ✨' : 'Welcome Back! 👋'}
              </Text>
              <Text style={styles.authSubtitle}>
                {isRegisterMode
                  ? 'Join our community of happy parents'
                  : 'Log in to track orders, saved addresses and faster checkout'}
              </Text>
            </View>

            {isRegisterMode && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Priya Sharma"
                  value={name}
                  onChangeText={setName}
                />
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <TextInput
                style={styles.input}
                placeholder="name@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            {isRegisterMode && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Phone Number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="10-digit mobile number"
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                />
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Password</Text>
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleAuthSubmit}
              disabled={submitting}
              activeOpacity={0.85}>
              {submitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.submitBtnText}>
                  {isRegisterMode ? 'Create Account' : 'Sign In'}
                </Text>
              )}
            </TouchableOpacity>

            <View style={styles.orDivider}>
              <View style={styles.dividerLine} />
              <Text style={styles.orText}>OR</Text>
              <View style={styles.dividerLine} />
            </View>

            <GoogleSignInButton title="Continue with Google" />

            <TouchableOpacity
              style={styles.demoBtn}
              onPress={handleDemoLogin}
              disabled={submitting}
              activeOpacity={0.85}>
              <Text style={styles.demoBtnText}>⚡ Quick Demo Sign In</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.toggleAuth}
              onPress={() => setIsRegisterMode(!isRegisterMode)}>
              <Text style={styles.toggleAuthText}>
                {isRegisterMode
                  ? 'Already have an account? Sign In'
                  : "Don't have an account? Create One"}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Account Menu Items */}
        <View style={styles.menuSection}>
          <Text style={styles.sectionHeading}>Orders & Shopping</Text>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/orders')}
            activeOpacity={0.7}>
            <View style={[styles.menuIcon, { backgroundColor: BrandColors.softBlue }]}>
              <Ionicons name="cube-outline" size={20} color={BrandColors.blue} />
            </View>
            <View style={styles.menuTextWrap}>
              <Text style={styles.menuTitle}>My Orders</Text>
              <Text style={styles.menuSub}>Track, view, and manage your orders</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={BrandColors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/(tabs)/wishlist')}
            activeOpacity={0.7}>
            <View style={[styles.menuIcon, { backgroundColor: BrandColors.softPink }]}>
              <Ionicons name="heart-outline" size={20} color={BrandColors.pink} />
            </View>
            <View style={styles.menuTextWrap}>
              <Text style={styles.menuTitle}>Saved Wishlist</Text>
              <Text style={styles.menuSub}>Items you picked for your kids</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={BrandColors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Support & Store Info */}
        <View style={styles.menuSection}>
          <Text style={styles.sectionHeading}>Help & Information</Text>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() =>
              Alert.alert(
                'Size Guide',
                '📏 Kids Standard Sizing:\n• 0–2 Years: Newborn to Toddler (up to 85cm)\n• 2–5 Years: Preschoolers (85–110cm)\n• 5–8 Years: School Kids (110–128cm)\n• 8–12 Years: Growing Stars (128–152cm)\n• 12–15 Years: Teen Edition (152–165cm)'
              )
            }
            activeOpacity={0.7}>
            <View style={[styles.menuIcon, { backgroundColor: BrandColors.softYellow }]}>
              <Ionicons name="resize-outline" size={20} color={BrandColors.navy} />
            </View>
            <View style={styles.menuTextWrap}>
              <Text style={styles.menuTitle}>Size Guide & Fit</Text>
              <Text style={styles.menuSub}>Find the right fit for your little ones</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={BrandColors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() =>
              Alert.alert(
                'Contact Support',
                '📞 Customer Care: +91 9135594888\n✉️ Email: support@littlestar.com\n📍 Store: Zero Mile, Dumri, Biraul, Bihar'
              )
            }
            activeOpacity={0.7}>
            <View style={[styles.menuIcon, { backgroundColor: '#F0FDF4' }]}>
              <Ionicons name="call-outline" size={20} color={BrandColors.green} />
            </View>
            <View style={styles.menuTextWrap}>
              <Text style={styles.menuTitle}>Customer Support</Text>
              <Text style={styles.menuSub}>Call or message our care team</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={BrandColors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() =>
              Alert.alert(
                'About LittleStar',
                '⭐ LittleStar is an Indian boutique kidswear brand dedicated to crafting breathable, vibrant, and durable outfits for everyday play and special occasions.'
              )
            }
            activeOpacity={0.7}>
            <View style={[styles.menuIcon, { backgroundColor: '#FAF5FF' }]}>
              <Ionicons name="information-circle-outline" size={20} color="#9333EA" />
            </View>
            <View style={styles.menuTextWrap}>
              <Text style={styles.menuTitle}>About LittleStar</Text>
              <Text style={styles.menuSub}>Our story and fabric promise</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={BrandColors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        {isAuthenticated && (
          <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.8}>
            <Ionicons name="log-out-outline" size={20} color={BrandColors.red} />
            <Text style={styles.logoutBtnText}>Log Out</Text>
          </TouchableOpacity>
        )}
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
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#1239B8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: BrandColors.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  profileInfo: {
    marginLeft: 16,
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '800',
    color: BrandColors.text,
  },
  userEmail: {
    fontSize: 13,
    color: BrandColors.textMuted,
    marginTop: 2,
  },
  userPhone: {
    fontSize: 12,
    color: BrandColors.navy,
    fontWeight: '600',
    marginTop: 2,
  },
  authCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  authHeader: {
    marginBottom: 16,
  },
  authTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: BrandColors.navy,
  },
  authSubtitle: {
    fontSize: 12,
    color: BrandColors.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },
  inputGroup: {
    marginBottom: 12,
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
  submitBtn: {
    backgroundColor: BrandColors.blue,
    borderRadius: 14,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  orDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
    gap: 8,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  orText: {
    fontSize: 11,
    fontWeight: '700',
    color: BrandColors.textMuted,
  },
  demoBtn: {
    backgroundColor: BrandColors.softYellow,
    borderRadius: 14,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  demoBtnText: {
    color: BrandColors.navy,
    fontSize: 13,
    fontWeight: '800',
  },
  toggleAuth: {
    marginTop: 14,
    alignItems: 'center',
  },
  toggleAuthText: {
    color: BrandColors.blue,
    fontSize: 12,
    fontWeight: '700',
  },
  menuSection: {
    marginBottom: 20,
  },
  sectionHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: BrandColors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
    marginLeft: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuTextWrap: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: BrandColors.text,
  },
  menuSub: {
    fontSize: 11,
    color: BrandColors.textMuted,
    marginTop: 2,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 10,
  },
  logoutBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: BrandColors.red,
  },
});
