import * as React from 'react';
import { TextInput, View } from 'react-native';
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

export function ChangePasswordForm() {
  const router = useRouter();
  const codeInputRef = React.useRef<TextInput>(null);

  function onPasswordSubmitEditing() {
    codeInputRef.current?.focus();
  }

  function onSubmit() {
    // TODO: Submit form and navigate to protected screen if successful
    router.replace('/(settings)/general-setting');
  }

  return (
    <View className="gap-4">
      <Card className="gap-4 border-border/0 sm:border-border shadow-none sm:shadow-sm sm:shadow-black/5">
        {/*<CardHeader>*/}
        {/*  <CardTitle className="text-center text-xl sm:text-left">Đổi mật khẩu</CardTitle>*/}
        {/*  <CardDescription className="text-center sm:text-left">*/}
        {/*    Thay đổi mật khẩu*/}
        {/*  </CardDescription>*/}
        {/*</CardHeader>*/}
        <CardContent className="gap-4 px-4">
          <View className="gap-4">
            <View className="gap-1.5">
              <View className="flex-row items-center">
                <Label htmlFor="password-old">Mật khẩu cũ</Label>
              </View>
              <Input
                id="password-old"
                placeholder="Nhập mật khẩu cũ"
                secureTextEntry
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={onPasswordSubmitEditing}
              />
            </View>
            <View className="gap-1.5">
              <View className="flex-row items-center">
                <Label htmlFor="password-new">Mật khẩu mới</Label>
              </View>
              <Input
                id="password-new"
                placeholder="Nhập mật khẩu mới"
                secureTextEntry
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={onPasswordSubmitEditing}
              />
            </View>
            <View className="gap-1.5">
              <View className="flex-row items-center">
                <Label htmlFor="password-retype">Nhập lại mật khẩu mới</Label>
              </View>
              <Input
                id="password-retype"
                placeholder="Nhập lại mật khẩu mới"
                secureTextEntry
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={onPasswordSubmitEditing}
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
