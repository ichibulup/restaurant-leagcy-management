import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import * as React from 'react';
import { TextInput, View } from 'react-native';

export function ResetPasswordForm() {
  const codeInputRef = React.useRef<TextInput>(null);

  function onPasswordSubmitEditing() {
    codeInputRef.current?.focus();
  }

  function onSubmit() {
    // TODO: Submit form and navigate to protected screen if successful
  }

  return (
    <View className="gap-4">
      <Card className="gap-4 border-border/0 sm:border-border shadow-none sm:shadow-sm sm:shadow-black/5">
        {/*<CardHeader>*/}
        {/*  <CardTitle className="text-center text-xl sm:text-left">Đặt lại mật khẩu</CardTitle>*/}
        {/*  <CardDescription className="text-center sm:text-left">*/}
        {/*    Nhập mã xác thực gửi về email và đặt mật khẩu mới*/}
        {/*  </CardDescription>*/}
        {/*</CardHeader>*/}
        <CardContent className="gap-4 px-4">
          <View className="gap-4">
            <View className="gap-1.5">
              <View className="flex-row items-center">
                <Label htmlFor="password">Mật khẩu mới</Label>
              </View>
              <Input
                id="password"
                placeholder="Nhập mật khẩu mới"
                secureTextEntry
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={onPasswordSubmitEditing}
              />
            </View>
            <View className="gap-1.5">
              <Label htmlFor="code">Mã xác thực</Label>
              <Input
                id="code"
                placeholder="Nhập mã xác thực"
                autoCapitalize="none"
                returnKeyType="send"
                keyboardType="numeric"
                autoComplete="sms-otp"
                textContentType="oneTimeCode"
                onSubmitEditing={onSubmit}
              />
            </View>
            <Button className="w-full" onPress={onSubmit}>
              <Text>Đặt lại mật khẩu</Text>
            </Button>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
