import React from 'react';
import { ScrollView, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Card } from "@/components/ui/card";
import { Settings } from 'lucide-react-native';

export function DrawerContent() {
  return (
    <>
    </>
  )
}

export function DrawerMainContent() {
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
            <Text>Japtor</Text>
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
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
        <Button className="">
          <Icon as={Settings} size={24} className="text-background" />
          <Text>Japtor</Text>
        </Button>
      </ScrollView>
    </>
  )
}

export function DrawerSettingContent() {
  return (
    <>
    </>
  )
}
