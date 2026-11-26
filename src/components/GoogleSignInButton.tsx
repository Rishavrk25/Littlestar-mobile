import React, { useEffect, useState } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { useAuth } from '@/context/AuthContext';
import { BrandColors } from '@/constants/theme';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_WEB_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ||
  '1045260659532-p4f2h3g6t5d2m8uqj40trr0r8pok518b.apps.googleusercontent.com';
const GOOGLE_ANDROID_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || '';

interface GoogleSignInButtonProps {
  onSuccess?: () => void;
  title?: string;
}

export function GoogleSignInButton({
  onSuccess,
  title = 'Continue with Google',
}: GoogleSignInButtonProps) {
  const { loginWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    androidClientId: GOOGLE_ANDROID_CLIENT_ID || undefined,
    webClientId: GOOGLE_WEB_CLIENT_ID,
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const { id_token } = response.params;
      if (id_token) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLoading(true);
        loginWithGoogle(id_token)
          .then(() => {
            Alert.alert('Welcome!', 'Signed in successfully with Google.');
            onSuccess?.();
          })
          .catch((err: any) => {
            Alert.alert('Google Sign-In', err?.message || 'Failed to authenticate with Google.');
          })
          .finally(() => {
            setLoading(false);
          });
      }
    } else if (response?.type === 'error') {
      Alert.alert(
        'Google OAuth Notice',
        response.error?.message || 'Google Sign-In was cancelled or not completed.'
      );
    }
  }, [response, loginWithGoogle, onSuccess]);

  const handlePress = async () => {
    try {
      setLoading(true);
      if (request) {
        const result = await promptAsync();
        if (result.type !== 'success') {
          setLoading(false);
        }
      } else {
        // Fallback for emulator without Google Play Services configured
        await loginWithGoogle('demo-google-token');
        Alert.alert('Demo Sign In', 'Signed in with demo Google account.');
        onSuccess?.();
        setLoading(false);
      }
    } catch {
      setLoading(false);
    }
  };

  return (
    <TouchableOpacity
      style={styles.googleBtn}
      onPress={handlePress}
      disabled={loading}
      activeOpacity={0.85}>
      {loading ? (
        <ActivityIndicator size="small" color={BrandColors.navy} />
      ) : (
        <View style={styles.contentRow}>
          {/* Google 4-Color 'G' Icon */}
          <View style={styles.googleIconCircle}>
            <Text style={styles.googleIconText}>G</Text>
          </View>
          <Text style={styles.btnText}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  googleBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  googleIconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4285F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleIconText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 14,
  },
  btnText: {
    fontSize: 14,
    fontWeight: '700',
    color: BrandColors.navy,
  },
});
