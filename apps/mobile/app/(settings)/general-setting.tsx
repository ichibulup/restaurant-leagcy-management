import React, { useEffect } from 'react';
import { ScrollView, View, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Switch } from '@/components/ui/switch';
import { HeaderStack } from '@/components/layout/header';
import { SettingAction } from '@/components/element/flat-scroll';
// import { useAuthContext } from '@/components/providers/auth';
import {
  ArrowLeft,
  LogOut,
  User,
  MapPin,
  KeyRound,
  ScanFace,
  Globe,
  Moon,
  Bell,
  Info,
  FileText,
  Shield,
  Fingerprint
} from 'lucide-react-native';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useColorScheme } from 'nativewind';
import * as Haptics from 'expo-haptics';
import { SignOutElement } from '@/components/form/auth/sign-out-button';
import { useAuthContext } from '@/hooks/use-auth-context';

export default function GeneralSetting() {
  const router = useRouter();
  const [biometricEnabled, setBiometricEnabled] = React.useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const { colorScheme, toggleColorScheme } = useColorScheme();
  const { session, profile, user, isLoggedIn, isLoading } = useAuthContext();
  
  // Do NOT navigate from here - let _layout.tsx + Stack.Protected handle routing
  // Navigation from here causes conflicts with the guard system

  const toggleBiometric = (checked: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setBiometricEnabled(checked);
  };

   const toggleNotifications = (checked: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setNotificationsEnabled(checked);
  };

  return (
    <>
      <HeaderStack
        title="Cài đặt"
        position="sides"
        iconLeft={ArrowLeft}
        actionLeft={() => router.back()}
        iconRight={LogOut}
        actionRight={() => {}} 
      />
      <ScrollView className="p-4" showsVerticalScrollIndicator={false}>
        
        {/* Cài đặt cá nhân */}
        <View className="mb-6 gap-2">
          <Label className="font-normal text-muted-foreground mb-2">
            Cài đặt cá nhân
          </Label>
          <View className="gap-1">
            <SettingAction
              icon={User}
              title="Thông tin cá nhân"
              onPress={() => router.push('/(settings)/information-setting')}
            />
            <SettingAction
              icon={MapPin}
              title="Địa chỉ"
              onPress={() => router.push('/(settings)/address-setting')} 
            />
          </View>
        </View>

        {/* Cài đặt An toàn - Bảo mật */}
        <View className="mb-6 gap-2">
          <Label className="font-normal text-muted-foreground mb-2">
            Cài đặt An toàn - Bảo mật
          </Label>
          <View className="gap-1">
             <SettingAction
              icon={KeyRound}
              title="Đổi mật khẩu"
              onPress={() => router.push('/(auth)/change-password')}
            />
            <SettingAction
              icon={ScanFace}
              title="Cài đặt FaceID"
              onPress={() => {}} 
            />
             <SettingAction
              icon={Fingerprint}
              title="Đăng nhập sinh trắc học"
              rightElement={
                <Switch
                  checked={biometricEnabled}
                  onCheckedChange={toggleBiometric}
                />
              }
            />
          </View>
        </View>

        {/* Cài đặt ứng dụng */}
        <View className="mb-6 gap-2">
          <Label className="font-normal text-muted-foreground mb-2">
            Cài đặt ứng dụng
          </Label>
          <View className="gap-1">
            <SettingAction
              icon={Globe}
              title="Ngôn ngữ"
              onPress={() => {}}
            />
             <SettingAction
              icon={Moon}
              title="Giao diện tối"
              rightElement={
                <Switch
                  checked={colorScheme === 'dark'}
                  onCheckedChange={toggleColorScheme}
                />
              }
            />
             <SettingAction
              icon={Bell}
              title="Thông báo"
              rightElement={
                <Switch
                  checked={notificationsEnabled}
                  onCheckedChange={toggleNotifications}
                />
              }
            />
          </View>
        </View>

        {/* Thông tin */}
        <View className="mb-6 gap-2">
          <Label className="font-normal text-muted-foreground mb-2">
            Thông tin
          </Label>
          <View className="gap-1">
            <SettingAction
              icon={Info}
              title="Về ứng dụng"
              onPress={() => {}}
            />
            <SettingAction
              icon={FileText}
              title="Điều khoản sử dụng"
              onPress={() => router.push('/(auth)/sign-up/terms')}
            />
            <SettingAction
              icon={Shield}
              title="Chính sách bảo mật"
              onPress={() => router.push('/(auth)/sign-up/privacy')}
            />
          </View>
        </View>

        {/* Logout Button */}
        <SignOutElement/>

        {/* Đăng xuất */}
        {/* <TouchableOpacity onPress={handleSignOut} className="mt-4 active:opacity-90">
          <View className="w-full bg-destructive/10 border border-destructive/20 rounded-2xl items-center justify-center py-3">
            <Text className="text-destructive font-medium">Đăng xuất</Text>
          </View>
        </TouchableOpacity> */}
      </ScrollView>
    </>
  );
}
