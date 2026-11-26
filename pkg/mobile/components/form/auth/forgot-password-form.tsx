import { useRouter } from 'expo-router';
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
import { View } from 'react-native';

export function ForgotPasswordForm() {
  const router = useRouter();

  function onSubmit() {
    // TODO: Submit form and navigate to reset password screen if successful
    router.replace('/(auth)/sign-up/verify-email');
  }

  return (
    <View className="gap-4">
      <Card className="gap-4 border-border/0 sm:border-border shadow-none sm:shadow-sm sm:shadow-black/5">
        {/*<CardHeader>*/}
        {/*  <CardTitle className="text-center text-xl sm:text-left">Quên mật khẩu?</CardTitle>*/}
        {/*  <CardDescription className="text-center sm:text-left">*/}
        {/*    Nhập email để đặt lại mật khẩu mới*/}
        {/*  </CardDescription>*/}
        {/*</CardHeader>*/}
        <CardContent className="gap-4 px-4">
          <View className="gap-4">
            <View className="gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                placeholder="Nhập email của bạn"
                keyboardType="email-address"
                autoComplete="email"
                autoCapitalize="none"
                returnKeyType="send"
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
