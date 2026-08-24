import React, { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Building2, Package, Utensils } from 'lucide-react-native';
import { HeaderBack } from '@/components/layout/header';
import { SearchBarHolder } from '@/components/element/search-bar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/element/tabs';
import { Text } from '@/components/ui/text';
import { Blank, Indicator } from '@/components/layout/indicator';
import { MenuItemCard } from '@/components/element/menu';
import { SearchIngredientList, SearchRestaurantList, SearchRestaurantDataColumn, SearchIngredientDataColumn } from '@/components/element/search-result';
import { MenuItemDataColumn } from '@/lib/interfaces';
import { getArrayData, toStringValue } from '@/lib/utils/formatters';
import { useSearchQuery } from '@/state/api';

type ResultTab = 'menu' | 'restaurant' | 'ingredient';

export default function ResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState<ResultTab>('menu');

  const query = useMemo(() => {
    const value = Array.isArray(params.query) ? params.query[0] : params.query;
    return toStringValue(value).trim();
  }, [params.query]);

  const {
    data,
    isLoading,
    isFetching,
    refetch,
  } = useSearchQuery(
    { q: query },
    {
      skip: !query,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    }
  );

  const menuItems = useMemo<MenuItemDataColumn[]>(
    () => getArrayData<MenuItemDataColumn>((data as Record<string, unknown> | undefined)?.menuItems),
    [data]
  );

  const restaurants = useMemo<SearchRestaurantDataColumn[]>(
    () => getArrayData<SearchRestaurantDataColumn>((data as Record<string, unknown> | undefined)?.restaurants),
    [data]
  );

  const ingredients = useMemo<SearchIngredientDataColumn[]>(
    () => getArrayData<SearchIngredientDataColumn>((data as Record<string, unknown> | undefined)?.ingredients),
    [data]
  );

  const shouldShowEmptyKeyword = !query;

  return (
    <>
      <HeaderBack>
        <SearchBarHolder
          placeholder={query || 'Tìm nhà hàng, món ăn...'}
          onPress={() => router.back()}
        />
      </HeaderBack>

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as ResultTab)}
        className="flex-1 gap-0">
        <View className="border-b border-border bg-background p-4">
          <TabsList className="flex-row gap-2">
            <TabsTrigger value="menu" className="h-full flex-1 items-center justify-center">
              <Text numberOfLines={1} className="text-center text-sm font-medium">
                Món ăn
              </Text>
            </TabsTrigger>
            <TabsTrigger value="restaurant" className="h-full flex-1 items-center justify-center">
              <Text numberOfLines={1} className="text-center text-sm font-medium">
                Nhà hàng
              </Text>
            </TabsTrigger>
            <TabsTrigger value="ingredient" className="h-full flex-1 items-center justify-center">
              <Text numberOfLines={1} className="text-center text-sm font-medium">
                Nguyên liệu
              </Text>
            </TabsTrigger>
          </TabsList>
        </View>

        <TabsContent value="menu" className="flex-1">
          <ScrollView
            className="flex-1 bg-background"
            refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} />}>
            <View className="p-4">
              {shouldShowEmptyKeyword ? (
                <Blank
                  icon={Utensils}
                  title="Nhập từ khoá để tìm kiếm"
                  description="Hãy quay lại màn tìm kiếm và nhập món ăn hoặc nhà hàng."
                  className="py-10"
                />
              ) : isLoading ? (
                <Indicator inline text="Đang tải kết quả..." className="py-10" />
              ) : menuItems.length === 0 ? (
                <Blank
                  icon={Utensils}
                  title="Không tìm thấy món ăn"
                  description="Hãy thử từ khoá khác."
                  className="py-10"
                />
              ) : (
                <View className="gap-4">
                  {menuItems.map((item, index) => (
                    <MenuItemCard
                      key={item.id || `menu-item-${index}`}
                      item={item}
                      onSelectItem={() => undefined}
                      selectedItem={null}
                    />
                  ))}
                </View>
              )}
            </View>
          </ScrollView>
        </TabsContent>

        <TabsContent value="restaurant" className="flex-1">
          <ScrollView
            className="flex-1 bg-background"
            refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} />}>
            <View className="p-4">
              {shouldShowEmptyKeyword ? (
                <Blank
                  icon={Building2}
                  title="Nhập từ khoá để tìm kiếm"
                  description="Hãy quay lại màn tìm kiếm và nhập món ăn hoặc nhà hàng."
                  className="py-10"
                />
              ) : isLoading ? (
                <Indicator inline text="Đang tải kết quả..." className="py-10" />
              ) : (
                <SearchRestaurantList data={restaurants} />
              )}
            </View>
          </ScrollView>
        </TabsContent>

        <TabsContent value="ingredient" className="flex-1">
          <ScrollView
            className="flex-1 bg-background"
            refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} />}>
            <View className="p-4">
              {shouldShowEmptyKeyword ? (
                <Blank
                  icon={Package}
                  title="Nhập từ khoá để tìm kiếm"
                  description="Hãy quay lại màn tìm kiếm và nhập món ăn hoặc nhà hàng."
                  className="py-10"
                />
              ) : isLoading ? (
                <Indicator inline text="Đang tải kết quả..." className="py-10" />
              ) : (
                <SearchIngredientList data={ingredients} />
              )}
            </View>
          </ScrollView>
        </TabsContent>
      </Tabs>
    </>
  );
}
