import React, { useState } from 'react';
import { View, TouchableOpacity, ScrollView } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router, useRouter } from 'expo-router';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Switch } from '@/components/ui/switch';
import { HeaderStack } from '@/components/layout/header';
import {
  ArrowLeft,
  ChevronRight,
  EllipsisVertical,
  KeyRound,
  Lock,
  LogOut,
  MapPin,
  ScanFace,
  User,
} from 'lucide-react-native';

// import {
//   configureReanimatedLogger,
//   ReanimatedLogLevel,
// } from 'react-native-reanimated';
//
// // This is the default configuration
// configureReanimatedLogger({
//   level: ReanimatedLogLevel.warn,
//   strict: true, // Reanimated runs in strict mode by default
// });

export default function GeneralSetting() {
  const router = useRouter()
  const [checked, setChecked] = React.useState(false);

  function onPress() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setChecked((prev) => !prev);
  }

  function onCheckedChange(checked: boolean) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setChecked(checked);
  }

  return (
    <>
      <HeaderStack
        title="Cài đặt"
        position="sides"
        iconLeft={ArrowLeft}
        actionLeft={() => router.back()}
        iconRight={LogOut}
      />
      <ScrollView className="p-4">
        <View className="mb-4 gap-4">
          <Label className="font-normal text-muted-foreground">
            Cài đặt cá nhân
          </Label>
          <View className="gap-2">
            <View
              className="flex-row justify-between items-center w-full py-2"
              // variant="ghost"
            >
              <Label
                nativeID="japtor"
                htmlFor="japtor"
                onPress={onPress}
              >
                Japtor
              </Label>
              <Switch
                id="japtor"
                nativeID="japtor"
                checked={checked}
                onCheckedChange={onCheckedChange}
                // className="border-foreground"
              />
            </View>
            <TouchableOpacity
              className="flex-row justify-between w-full py-2"
              // variant="ghost"
              onPress={() => router.push('/(settings)/information-setting')}
            >
              <View className="flex-row items-center gap-2">
                <View className="justify-center items-center h-9 w-9 rounded-full border border-border bg-background">
                  <Icon as={User} size={24} />
                </View>
                <Text>Thông tin cá nhân</Text>
              </View>
              <Icon as={ChevronRight} size={24} className="text-muted-foreground" />
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row justify-between w-full py-2"
              // variant="ghost"
              // onPress={() => router.push('/(settings)/change-password')}
            >
              <View className="flex-row items-center gap-2">
                <View className="justify-center items-center h-9 w-9 rounded-full border border-border bg-background">
                  <Icon as={MapPin} size={24} />
                </View>
                <Text>Địa chỉ</Text>
              </View>
              <Icon as={ChevronRight} size={24} className="text-muted-foreground" />
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row justify-between w-full py-2"
              // variant="ghost"
              // onPress={() => router.push('/(settings)/change-password')}
            >
              <View className="flex-row items-center gap-2">
                <View className="justify-center items-center h-9 w-9 rounded-full border border-border bg-background">
                  <Icon as={KeyRound} size={24} />
                </View>
                <Text>Đổi mật khẩu</Text>
              </View>
              <Icon as={ChevronRight} size={24} className="text-muted-foreground" />
            </TouchableOpacity>
          </View>
        </View>
        <View className="mb-4 gap-4">
          <Label className="font-normal text-sm text-muted-foreground uppercase">
            Cài đặt An toàn - Bảo mật
          </Label>
          <View className="gap-2">
            <TouchableOpacity
              className="flex-row justify-between w-full py-2"
              onPress={() => router.push('/(auth)/change-password')}
            >
              <View className="flex-row items-center gap-2">
                <View className="justify-center items-center h-9 w-9 rounded-full border border-border bg-background">
                  <Icon as={ScanFace} size={24} />
                </View>
                <Text>Cài đặt FaceID</Text>
              </View>
              <Icon as={ChevronRight} size={24} className="text-muted-foreground" />
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row justify-between w-full py-2"
              // onPress={() => router.push('/(settings)/change-password')}
            >
              <View className="flex-row items-center gap-2">
                <View className="justify-center items-center h-9 w-9 rounded-full border border-border bg-background">
                  <Icon as={Lock} size={24} />
                </View>
                <Text>Đổi mật khẩu</Text>
              </View>
              <Icon as={ChevronRight} size={24} className="text-muted-foreground" />
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row justify-between w-full py-2"
              // onPress={() => router.push('/(settings)/change-password')}
            >
              <View className="flex-row items-center gap-2">
                <View className="justify-center items-center h-9 w-9 rounded-full border border-border bg-background">
                  <Icon as={KeyRound} size={24} />
                </View>
                <Text>Đổi mật khẩu</Text>
              </View>
              <Icon as={ChevronRight} size={24} className="text-muted-foreground" />
            </TouchableOpacity>
          </View>
        </View>
        <View className="mb-4 gap-4">
          <Label className="font-normal text-sm text-muted-foreground uppercase">
            Cài đặt dịch vụ
          </Label>
          <View className="gap-2">
            <TouchableOpacity
              className="flex-row justify-between w-full py-2"
              // variant="ghost"
            >
              <Text>Japtor</Text>
              <Icon as={ChevronRight} size={24} className="text-muted-foreground" />
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row justify-between w-full py-2"
              // variant="ghost"
            >
              <Text>Japtor</Text>
              <Icon as={ChevronRight} size={24} className="text-muted-foreground" />
            </TouchableOpacity>
          </View>
        </View>
        <Button
          // onPress={handleSignOut}
          variant="default"
          className="flex justify-center items-center"
        >
          <Icon
            as={LogOut}
            size={16}
            className="text-background"
          />
          <Text className="">
            Đăng xuất
          </Text>
        </Button>
      </ScrollView>
    </>
  )
}
