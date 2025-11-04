import { SocialConnections } from '@/components/form/auth/social-connections';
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
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import * as React from 'react';
import { Pressable, Animated, Easing, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';

export function SignUpForm() {
  const passwordInputRef = React.useRef<TextInput>(null);
  const router = useRouter();
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  function onEmailSubmitEditing() {
    passwordInputRef.current?.focus();
  }

  function onSubmit() {
    // TODO: Submit form and navigate to protected screen if successful
    router.replace('/(auth)/sign-up/verify-email');
  }

  return (
    <View className="gap-6">
      <Card className="border-border/0 sm:border-border shadow-none sm:shadow-sm sm:shadow-black/5">
        <CardHeader>
          <CardTitle className="text-center text-xl sm:text-left">Tạo tài khoản mới</CardTitle>
          <CardDescription className="text-center sm:text-left">
            Chào mừng! Vui lòng điền thông tin để bắt đầu.
          </CardDescription>
        </CardHeader>
        <CardContent className="gap-6">
          <View className="gap-6">
            <View className="gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                placeholder="Nhập email của bạn"
                keyboardType="email-address"
                autoComplete="email"
                autoCapitalize="none"
                onSubmitEditing={onEmailSubmitEditing}
                returnKeyType="next"
                submitBehavior="submit"
              />
            </View>
            <View className="gap-1.5">
              <View className="flex-row items-center">
                <Label htmlFor="password">Mật khẩu</Label>
              </View>
              <Input
                ref={passwordInputRef}
                id="password"
                placeholder="Nhập mật khẩu"
                secureTextEntry
                returnKeyType="send"
                onSubmitEditing={onSubmit}
              />
            </View>
            <Button className="w-full" onPress={onSubmit}>
              <Text>Đăng ký</Text>
            </Button>
          </View>
          <View className="flex-row justify-center items-center">
            <Text className="text-center text-sm">Đã có tài khoản?</Text>
            <Pressable
              onPress={() => {
                router.replace('/sign-in');
              }}>
              <Text className="text-sm underline underline-offset-4 ml-2">Đăng nhập</Text>
            </Pressable>
          </View>
          <View className="flex-row items-center">
            <Separator className="flex-1" />
            <Text className="text-muted-foreground px-4 text-sm">hoặc</Text>
            <Separator className="flex-1" />
          </View>
          <SocialConnections />
        </CardContent>
      </Card>
    </View>
  );
}
