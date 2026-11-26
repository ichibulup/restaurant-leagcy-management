import { ChangePasswordForm } from '@/components/form/auth/change-password-form';
import * as React from 'react';
import { ScrollView, View } from 'react-native';
import { HeaderBack } from '@/components/layout/header';

export default function ChangePasswordScreen() {
  return (
    <>
      <HeaderBack title="Đổi mật khẩu" />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="sm:flex-1 items-center justify-center" // p-4 py-8 sm:py-4 sm:p-6 mt-safe
        keyboardDismissMode="interactive">
        <View
          className="w-full" // max-w-sm
        >
          <ChangePasswordForm />
        </View>
      </ScrollView>
    </>
  );
}
