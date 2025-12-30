import React, { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/card';
import { Settings, Star } from 'lucide-react-native';
import { SignOutElement } from '@/components/form/auth/sign-out-button';
import { AvatarUser } from '@/components/element/avatar';
import { ButtonCheckout, ButtonClear, ButtonReset, ButtonSync } from '@/components/auth-old/clear';
import { useUser } from '@/hooks/use-user';

export function DrawerContent({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const router = useRouter();
  return (
    <>
      <ScrollView className="bg-background px-4 pb-4 pt-16">
        <View className="mb-4 flex items-center">
          <Card className="w-full items-start bg-muted p-0">
            <AvatarUser
              user={user}
              // className="pt-[136px]"
              type="edit"
              outline="border-muted"
            />
          </Card>
        </View>
        <Text>Main</Text>
        {children}
        <ButtonClear/>
        <ButtonReset/>
        <ButtonSync/>
        <SignOutElement />
        <Button onPress={() => router.push("/(customer)/cart")}></Button>
      </ScrollView>
    </>
  );
}

export function DrawerItem() {
  return (
    <>
      <Button></Button>
    </>
  );
}

export function DrawerMainContent() {
  const router = useRouter();

  return (
    <>
      <DrawerContent>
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
        <Button
          onPress={() => router.push('/(auth)/sign-up/verify-email')}
          // size="icon"
          variant="default"
          className="mb-4">
          <Text>Verify Email</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/change-password')}
          // size="icon"
          variant="default"
          className="mb-4">
          <Text>Change Password</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/forgot-password')}
          // size="icon"
          variant="default"
          className="mb-4">
          <Text>Forgot Password</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/reset-password')}
          // size="icon"
          variant="default"
          className="mb-4">
          <Text>Reset Password</Text>
        </Button>
        <Button
          onPress={() => router.push('/(protected)/map')}
          // size="icon"
          variant="default"
          className="mb-4">
          <Text>Map</Text>
        </Button>
        <Button
          onPress={() => router.push('/(protected)/tracking')}
          // size="icon"
          variant="default"
          className="mb-4">
          <Text>Tracking</Text>
        </Button>
        <Button
          onPress={() => router.push('/(protected)/payment')}
          // size="icon"
          variant="default"
          className="mb-4">
          <Text>Pay</Text>
        </Button>
      </DrawerContent>
    </>
  );
}

export function DrawerDeliveryContent() {
  const router = useRouter();

  return (
    <>
      <DrawerContent>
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
        <Button
          onPress={() => router.push('/(auth)/sign-up/verify-email')}
          // size="icon"
          variant="default"
          className="mb-4">
          <Text>Verify Email</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/forgot-password')}
          // size="icon"
          variant="default"
          className="mb-4">
          <Text>Forgot Password</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/reset-password')}
          // size="icon"
          variant="default"
          className="mb-4">
          <Text>Reset Password</Text>
        </Button>
        <Button
          onPress={() => router.push('/(protected)/tracking')}
          // size="icon"
          variant="default"
          className="mb-4">
          <Text>Tracking</Text>
        </Button>
        <Button
          onPress={() => router.push('/(protected)/map')}
          // size="icon"
          variant="default"
          className="mb-4">
          <Text>Map</Text>
        </Button>
      </DrawerContent>
    </>
  );
}

export function DrawerGuestContent() {
  const router = useRouter();

  return (
    <>
      <DrawerContent>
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
      </DrawerContent>
    </>
  );
}

export function DrawerSettingContent() {
  return <></>;
}

export const Drawer = createDrawerNavigator();
