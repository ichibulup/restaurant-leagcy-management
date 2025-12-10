import { supabase } from '@/lib/supabase';
import * as AppleAuthentication from 'expo-apple-authentication';
import type { SignInWithIdTokenCredentials } from '@supabase/supabase-js';
import { router } from 'expo-router';
import { Platform, Alert } from 'react-native';

async function onAppleButtonPress() {
  try {
    // Performs login request
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });

    console.log('Apple credential received:', credential);

    // Sign in with Supabase using the Apple credential
    if (credential.identityToken) {
      const signInWithIdTokenCredentials: SignInWithIdTokenCredentials = {
        provider: 'apple',
        token: credential.identityToken,
      };

      const { data, error } = await supabase.auth.signInWithIdToken(signInWithIdTokenCredentials);

      if (error) {
        console.error('Error signing in with Apple:', error);
        Alert.alert('Lỗi đăng nhập', error.message);
        return;
      }

      if (data.user) {
        console.log('Apple sign in successful:', data.user);
        // Navigate to main app screen
        router.replace('/(main)/home');
      }
    }
  } catch (error: any) {
    if (error.code === 'ERR_REQUEST_CANCELED') {
      // User canceled the sign-in flow
      console.log('User canceled Apple sign in');
    } else {
      console.error('Error during Apple sign in:', error);
      Alert.alert('Lỗi', 'Không thể đăng nhập với Apple');
    }
  }
}

export function AppleSignInButton() {
  if (Platform.OS !== 'ios') { 
    return null; 
  }

  return (
    <AppleAuthentication.AppleAuthenticationButton
      buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
      buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
      cornerRadius={5}
      style={{ width: 200, height: 44 }}
      onPress={onAppleButtonPress}
    />
  );
}