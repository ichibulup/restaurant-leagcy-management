import * as React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { router, useRouter } from 'expo-router';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { HeaderStack } from '@/components/layout/header';
import {
  ArrowLeft,
  EllipsisVertical,
  LogOut
} from 'lucide-react-native';

export default function SettingScreen() {
  const router = useRouter()

  return (
    <>
      <HeaderStack
        position="sides"
        iconLeft={ArrowLeft}
        actionLeft={() => router.back()}
        iconRight={EllipsisVertical}
      ></HeaderStack>
      <View>
        <Card className="mb-8">
          <CardContent className="p-0">
            <Button
              // onPress={handleSignOut}
              className="flex justify-center items-center"
            >
              <Icon
                as={LogOut}
                size={24}
                className="text-background"
              />
              <Text className="">
                Đăng xuất
              </Text>
            </Button>
          </CardContent>
        </Card>
      </View>
    </>
  )
}
