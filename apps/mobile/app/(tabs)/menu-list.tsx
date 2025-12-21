import React, { useEffect } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useRouter } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { ArrowLeft, ListFilter, Search, ShoppingCart } from 'lucide-react-native';
import { MenuItemCard } from '@/components/element/menu';
import { SearchBarHolder } from '@/components/element/search-bar';
import { HeaderDrawer } from '@/components/layout/header';

export default function MenuTabScreen() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the restaurant menu page
    // router.replace('/(restaurant)/menu');
  }, []);

  return (
    <>
      <HeaderDrawer
        position="right"
        icon={ListFilter}
        action={() => router.push('/(customer)/cart')}>
        <SearchBarHolder
          placeholder="Tìm nhà hàng, món ăn..."
          onPress={() => router.push('/(shared)/search')}
        />
      </HeaderDrawer>
      {/*<View className="absolute top-0 left-0 right-0 z-50 bg-transparent pt-16 pb-4 px-4 border-b border-transparent">*/}
      {/*  <View className="flex-row items-center justify-between gap-3">*/}
      {/*    <Button*/}
      {/*      onPress={() => router.back()}*/}
      {/*      size="icon"*/}
      {/*      variant="default"*/}
      {/*      className="!bg-white rounded-full p-4 shadow-black/24">*/}
      {/*      <Icon as={ArrowLeft} className="size-6 text-black" />*/}
      {/*    </Button>*/}
      {/*    <View className="flex-1 items-center justify-center">*/}
      {/*      /!* <Text className="text-lg font-semibold text-foreground">Maps</Text> *!/*/}
      {/*    </View>*/}
      {/*    <Button*/}
      {/*      onPress={() => router.push('/(shared)/search')}*/}
      {/*      // disabled*/}
      {/*      size="icon"*/}
      {/*      variant="default"*/}
      {/*      className="!bg-white rounded-full p-4 shadow-black/24"*/}
      {/*    >*/}
      {/*      <Icon*/}
      {/*        as={Search}*/}
      {/*        className="size-6 text-black"*/}
      {/*      />*/}
      {/*    </Button>*/}
      {/*  </View>*/}
      {/*</View>*/}
      <ScrollView className="flex-1 bg-background">
        <View className="flex-row grid grid-cols-2 p-4 gap-4">
          <MenuItemCard />
          <MenuItemCard />
        </View>
      </ScrollView>
    </>
  );
}
