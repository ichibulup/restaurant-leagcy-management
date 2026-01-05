import * as React from 'react';
import { ScrollView, View } from 'react-native';
import { LoginForm } from '@/components/form/auth/sign-in-form';
import { HeaderBack } from '@/components/layout/header';

export default function SignInScreen() {
  return (
    <>
      <HeaderBack title="Đăng nhập" />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="sm:flex-1 items-center justify-center" // p-4 py-8 sm:py-4 sm:p-6 mt-safe
        keyboardDismissMode="interactive">
        <View
          className="w-full" // max-w-sm
        >
          <LoginForm />
        </View>
      </ScrollView>
    </>
  );
}
