import React from 'react';
import { View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Card } from "@/components/ui/card";

export function DrawerContent() {
  return (
    <>
    </>
  )
}

export function DrawerMainContent() {
  return (
    <>
      <View className="bg-background pt-16 pb-4 px-4">
        {/* <View className={`${backgroundColor} pt-16 pb-4 px-4 ${showBorder ? 'border-b border-border' : ''}`}> */}
        <View className="flex items-center gap-3">
          <Card className="w-full h-16 items-center justify-center bg-primary">
            <Text>Japtor</Text>
          </Card>
          <Button
            // onPress={iconRightAction}
            // size="icon"
            variant="default"
            className=""
          >
            {/*<Icon*/}
            {/*  as={}*/}
            {/*  className="size-6"*/}
            {/*/>*/}
            <Text>Japtor</Text>
          </Button>
        </View>
      </View>
    </>
  )
}

export function DrawerSettingContent() {
  return (
    <>
    </>
  )
}
