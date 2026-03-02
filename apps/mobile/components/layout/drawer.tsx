import React, { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/card';
import {
  Bookmark,
  ChevronUp,
  CircleHelp,
  Clapperboard,
  Clock3,
  FileText,
  LockKeyhole,
  MapPinned,
  Route,
  Settings,
  ShieldCheck,
  Star,
  Store,
  TriangleAlert,
  UserRoundPlus,
  Users,
} from 'lucide-react-native';
import { SignOutElement } from '@/components/form/auth/sign-out-button';
import { AvatarUser } from '@/components/element/avatar';
import { ButtonCheckout, ButtonClear, ButtonReset, ButtonSync } from '@/components/auth-old/clear';
import { useUser } from '@/hooks/use-user';
import { useAuth } from '@/hooks/use-auth'
import { SafeAreaView } from 'react-native-safe-area-context';

export function DrawerContent({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const { isLoggedIn } = useAuth();

  return (
    <>
      <ScrollView
        className="" // bg-background px-4 pb-4 pt-16
      >
        <SafeAreaView
          edges={['top', 'bottom']}
          className="p-4 pt-[5px] pb-0">
          <View className="mb-4 flex items-center">
            <Card className="w-full items-start bg-muted p-0">
              <AvatarUser
                user={user}
                // className="pt-[136px]"
                // type="edit"
                outline="border-muted"
              />
            </Card>
          </View>
          {/*<Text>Main</Text>*/}
          {children}
          {/* <ButtonClear /> */}
          {/* <ButtonReset /> */}
          {/* <ButtonSync /> */}
          {/* <Button onPress={() => router.push("/(customer)/cart")}></Button> */}
          {/* <SafeAreaView edges={['bottom']} className="">
          </SafeAreaView> */}
          {isLoggedIn && (
            <SignOutElement />
          )}
        </SafeAreaView>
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
  const quickActions = [
    { label: 'Memories', icon: Clock3, onPress: () => router.push('/(protected)/tracking') },
    { label: 'Saved', icon: Bookmark, onPress: () => router.push('/(protected)/payment') },
    { label: 'Groups', icon: Users, onPress: () => router.push('/(auth)/sign-up') },
    { label: 'Reels', icon: Clapperboard, onPress: () => router.push('/(auth)/sign-in') },
    { label: 'Marketplace', icon: Store, onPress: () => router.push('/(protected)/map') },
    { label: 'Friends', icon: UserRoundPlus, onPress: () => router.push('/(auth)/sign-up/verify-email') },
  ];

  return (
    <DrawerContent>
      <View className="mb-4 flex-row flex-wrap justify-between gap-y-3">
        {quickActions.map((item) => (
          <Button
            key={item.label}
            onPress={item.onPress}
            variant="outline"
            className="h-24 w-[48.5%] items-start justify-between rounded-2xl border-border bg-muted px-3 py-3">
            <Icon as={item.icon} size={24} className="text-foreground" />
            <Text className="text-left text-base font-semibold">{item.label}</Text>
          </Button>
        ))}
      </View>

      <Button
        onPress={() => router.push('/(pass)/change-password')}
        variant="secondary"
        className="mb-5 rounded-xl">
        <Text className="text-base font-semibold">See more</Text>
      </Button>

      <View className="mb-3 flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <Icon as={CircleHelp} size={20} className="text-foreground" />
          <Text className="text-xl font-semibold">Help and support</Text>
        </View>
        <Icon as={ChevronUp} size={20} className="text-foreground" />
      </View>

      <Button variant="outline" className="mb-3 justify-start rounded-2xl border-border bg-muted px-4 py-5">
        <View className="flex-row items-center gap-3">
          <Icon as={Star} size={20} className="text-foreground" />
          <Text className="text-base font-semibold">Meta AI support assistant</Text>
        </View>
      </Button>
      <Button variant="outline" className="mb-3 justify-start rounded-2xl border-border bg-muted px-4 py-5">
        <View className="flex-row items-center gap-3">
          <Icon as={ShieldCheck} size={20} className="text-foreground" />
          <Text className="text-base font-semibold">Support</Text>
        </View>
      </Button>
      <Button variant="outline" className="mb-3 justify-start rounded-2xl border-border bg-muted px-4 py-5">
        <View className="flex-row items-center gap-3">
          <Icon as={TriangleAlert} size={20} className="text-foreground" />
          <Text className="text-base font-semibold">Report a problem</Text>
        </View>
      </Button>
      <Button variant="outline" className="mb-5 justify-start rounded-2xl border-border bg-muted px-4 py-5">
        <View className="flex-row items-center gap-3">
          <Icon as={FileText} size={20} className="text-foreground" />
          <Text className="text-base font-semibold">Terms and Policies</Text>
        </View>
      </Button>

      <View className="mb-3 flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <Icon as={Settings} size={20} className="text-foreground" />
          <Text className="text-xl font-semibold">Settings and privacy</Text>
        </View>
        <Icon as={ChevronUp} size={20} className="text-foreground" />
      </View>

      <Button
        onPress={() => router.push('/(auth)/sign-in')}
        variant="outline"
        className="mb-3 justify-start rounded-2xl border-border bg-muted px-4 py-5">
        <View className="flex-row items-center gap-3">
          <Icon as={Settings} size={20} className="text-foreground" />
          <Text className="text-base font-semibold">Settings</Text>
        </View>
      </Button>
      <Button
        onPress={() => router.push('/(auth)/sign-up')}
        variant="outline"
        className="mb-3 justify-start rounded-2xl border-border bg-muted px-4 py-5">
        <View className="flex-row items-center gap-3">
          <Icon as={LockKeyhole} size={20} className="text-foreground" />
          <Text className="text-base font-semibold">Privacy Center</Text>
        </View>
      </Button>
    </DrawerContent>
  );
}

export function DrawerDeliveryContent() {
  const router = useRouter();
  const deliveryActions = [
    { label: 'Route', icon: Route, onPress: () => router.push('/(protected)/tracking') },
    { label: 'Map', icon: MapPinned, onPress: () => router.push('/(protected)/map') },
    { label: 'Sign in', icon: Star, onPress: () => router.push('/(auth)/sign-in') },
    { label: 'Verify Email', icon: Bookmark, onPress: () => router.push('/(auth)/sign-up/verify-email') },
  ];

  return (
    <DrawerContent>
      <View className="mb-4 flex-row flex-wrap justify-between gap-y-3">
        {deliveryActions.map((item) => (
          <Button
            key={item.label}
            onPress={item.onPress}
            variant="outline"
            className="h-24 w-[48.5%] items-start justify-between rounded-2xl border-border bg-muted px-3 py-3">
            <Icon as={item.icon} size={24} className="text-foreground" />
            <Text className="text-left text-base font-semibold">{item.label}</Text>
          </Button>
        ))}
      </View>

      <Button
        onPress={() => router.push('/(auth)/forgot-password')}
        variant="secondary"
        className="mb-5 rounded-xl">
        <Text className="text-base font-semibold">See more</Text>
      </Button>

      <View className="mb-3 flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <Icon as={CircleHelp} size={20} className="text-foreground" />
          <Text className="text-xl font-semibold">Help and support</Text>
        </View>
        <Icon as={ChevronUp} size={20} className="text-foreground" />
      </View>

      <Button variant="outline" className="mb-3 justify-start rounded-2xl border-border bg-muted px-4 py-5">
        <View className="flex-row items-center gap-3">
          <Icon as={Star} size={20} className="text-foreground" />
          <Text className="text-base font-semibold">Meta AI support assistant</Text>
        </View>
      </Button>
      <Button variant="outline" className="mb-3 justify-start rounded-2xl border-border bg-muted px-4 py-5">
        <View className="flex-row items-center gap-3">
          <Icon as={ShieldCheck} size={20} className="text-foreground" />
          <Text className="text-base font-semibold">Support</Text>
        </View>
      </Button>
      <Button variant="outline" className="mb-3 justify-start rounded-2xl border-border bg-muted px-4 py-5">
        <View className="flex-row items-center gap-3">
          <Icon as={TriangleAlert} size={20} className="text-foreground" />
          <Text className="text-base font-semibold">Report a problem</Text>
        </View>
      </Button>

      <View className="mb-3 flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <Icon as={Settings} size={20} className="text-foreground" />
          <Text className="text-xl font-semibold">Settings and privacy</Text>
        </View>
        <Icon as={ChevronUp} size={20} className="text-foreground" />
      </View>

      <Button
        onPress={() => router.push('/(pass)/reset-password')}
        variant="outline"
        className="mb-3 justify-start rounded-2xl border-border bg-muted px-4 py-5">
        <View className="flex-row items-center gap-3">
          <Icon as={Settings} size={20} className="text-foreground" />
          <Text className="text-base font-semibold">Settings</Text>
        </View>
      </Button>
      <Button
        onPress={() => router.push('/(auth)/sign-up')}
        variant="outline"
        className="mb-3 justify-start rounded-2xl border-border bg-muted px-4 py-5">
        <View className="flex-row items-center gap-3">
          <Icon as={LockKeyhole} size={20} className="text-foreground" />
          <Text className="text-base font-semibold">Privacy Center</Text>
        </View>
      </Button>
    </DrawerContent>
  );
}

export function DrawerGuestContent() {
  const router = useRouter();

  return (
    <>
      <DrawerContent>
        <Button
          onPress={() => router.push('/(auth)/sign-in')}
          // size="icon"
          variant="default"
          className="mb-4">
          <Text>Đăng nhập</Text>
        </Button>
        <Button
          onPress={() => router.push('/(auth)/sign-up')}
          // size="icon"
          variant="default"
          className="mb-4">
          <Text>Đăng ký</Text>
        </Button>
      </DrawerContent>
    </>
  );
}

export function DrawerSettingContent() {
  return <></>;
}

export const Drawer = createDrawerNavigator();
