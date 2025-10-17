import React from 'react';
import { useRouter, Stack } from 'expo-router';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { ArrowLeft, Menu, SquarePen } from 'lucide-react-native';

export default function AuthLayout() {
  const router = useRouter();

  return (
    <>
      <Stack
        screenOptions={{
          animation: 'none', // hoặc 'fade', 'none', 'slide_from_right', 'slide_from_left', 'slide_from_bottom'
          // headerShown: false,
          header: () => (
            <View className="bg-background pt-16 pb-4 px-4 border-b border-border">
              <View className="flex-row items-center justify-between gap-3">
                <Button
                  onPress={() => router.back()}
                  size="icon"
                  variant="ghost"
                  className="rounded-full p-4"
                >
                  <Icon
                    as={ArrowLeft}
                    className="size-6"
                  />
                </Button>
                <View className="flex-1 justify-center items-center">
                  <Text className="text-lg font-semibold text-foreground"></Text>
                </View>
                <Button
                  // onPress={toggleDrawer}
                  disabled
                  size="icon"
                  variant="ghost"
                  className="rounded-full p-4"
                >
                  {/*<Icon*/}
                  {/*  as={SquarePen}*/}
                  {/*  className="size-6"*/}
                  {/*/>*/}
                </Button>
              </View>
            </View>
          ),
        }}
      />
    </>
  )
}
