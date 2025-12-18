import React from 'react';
import { ScrollView, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Card } from "@/components/ui/card";
import { Settings } from 'lucide-react-native';
import { router, useRouter } from 'expo-router';

export function DrawerContent() {
  return (
    <>
    </>
  )
}

export function DrawerMainContent() {
  const router = useRouter();

  return (
    <>
      {/*<View className="bg-background pt-16 pb-4 px-4">*/}
      {/*  /!* <View className={`${backgroundColor} pt-16 pb-4 px-4 ${showBorder ? 'border-b border-border' : ''}`}> *!/*/}
      {/*  <View className="flex items-center gap-3">*/}
      {/*    <Card className="w-full items-center justify-center">*/}
      {/*      <Text>Japtor</Text>*/}
      {/*    </Card>*/}
      {/*  </View>*/}
      {/*</View>*/}
      <ScrollView className="bg-background pt-16 pb-4 px-4">
        <View className="flex items-center gap-3 mb-4">
          <Card className="w-full items-center justify-center">
            <Text>Main</Text>
          </Card>
        </View>
        <Button
          // onPress={iconRightAction}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          {/*<Icon*/}
          {/*  as={}*/}
          {/*  className="size-6"*/}
          {/*/>*/}
          <Text>Japtor</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/sign-in')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Sign in</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/sign-up')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Sign up</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/sign-up/verify-email')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Verify Email</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/change-password')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Change Password</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/forgot-password')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Forgot Password</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/reset-password')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Reset Password</Text>
        </Button>
        <Button
          onPress={() => router.push('/(protected)/map')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Map</Text>
        </Button>
        <Button
          onPress={() => router.push('/(protected)/tracking')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Tracking</Text>
        </Button>
        <Button
          onPress={() => router.push('/(shared)/menu-item')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Item</Text>
        </Button>
        <Button
          onPress={() => router.push('/(deliver)/delivery')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Deliver</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
      </ScrollView>
    </>
  )
}

export function DrawerDeliveryContent() {
  const router = useRouter();

  return (
    <>
      <ScrollView className="bg-background pt-16 pb-4 px-4">
        <View className="flex items-center gap-3 mb-4">
          <Card className="w-full items-center justify-center">
            <Text>Delivery</Text>
          </Card>
        </View>
        <Button
          variant="default"
          className="mb-4"
        >
          <Text>Japtor</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/sign-in')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Sign in</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/sign-up')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Sign up</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/sign-up/verify-email')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Verify Email</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/forgot-password')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Forgot Password</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/reset-password')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Reset Password</Text>
        </Button>
        <Button
          onPress={() => router.push('/(protected)/tracking')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Tracking</Text>
        </Button>
        <Button
          onPress={() => router.push('/(protected)/map')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Map</Text>
        </Button>
        <Button
          onPress={() => router.push('/(shared)/menu-item')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Item</Text>
        </Button>
        <Button
          onPress={() => router.push('/(deliver)/delivery')}
          // size="icon"
          variant="default"
          className="mb-4"
        >
          <Text>Deliver</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
      </ScrollView>
    </>
  )
}

export function DrawerGuestContent() {
  const router = useRouter();

  return (
    <>
      <ScrollView className="bg-background px-4 pb-4 pt-16">
        <View className="mb-4 flex items-center gap-3">
          <Card className="w-full items-center justify-center">
            <Text>Main</Text>
          </Card>
        </View>
        <Button
          // onPress={iconRightAction}
          // size="icon"
          variant="default"
          className="mb-4">
          {/*<Icon*/}
          {/*  as={}*/}
          {/*  className="size-6"*/}
          {/*/>*/}
          <Text>Japtor</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/sign-in')}
          // size="icon"
          variant="default"
          className="mb-4">
          <Text>Sign in</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/sign-up')}
          // size="icon"
          variant="default"
          className="mb-4">
          <Text>Sign up</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
      </ScrollView>
    </>
  );
}

export function DrawerSettingContent() {
  return (
    <>
    </>
  )
}
