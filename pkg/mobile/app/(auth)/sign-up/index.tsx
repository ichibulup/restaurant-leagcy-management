import { SignUpForm } from '@/components/form/auth/sign-up-form';
import * as React from 'react';
import { ScrollView, View } from 'react-native';
import { HeaderBack } from '@/components/layout/header';

export default function SignUpScreen() {
  return (
    <>
      <HeaderBack title="Đăng ký" />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="sm:flex-1 items-center justify-center pb-6" // p-4 py-8 sm:py-4 sm:p-6 mt-safe ios:mt-0
        keyboardDismissMode="interactive"
      >
        <View
          className="w-full" // max-w-sm
        >
          <SignUpForm />
        </View>
      </ScrollView>
    </>
  );
}
