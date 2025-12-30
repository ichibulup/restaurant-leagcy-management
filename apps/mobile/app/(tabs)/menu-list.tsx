import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { ScrollView, View, FlatList } from 'react-native';
import { router, useRouter } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { ArrowLeft, ListFilter, Search, ShoppingCart, Utensils } from 'lucide-react-native';
import { MenuItemCard } from '@/components/element/menu';
import { SearchBarHolder } from '@/components/element/search-bar';
import { HeaderDrawer } from '@/components/layout/header';
import { MenuItemDataColumn } from '@/constants/interfaces';
import { useGetAllMenuItemsQuery } from '@/state/api';
import { Blank, Indicator } from '@/components/layout/indicator';

export default function MenuTabScreen() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("popular");
  const [pageSize, setPageSize] = useState(12);
  const [selectedItem, setSelectedItem] = useState<MenuItemDataColumn | null>(null);

  const { data: menuItems, refetch: refetchMenuItems, isLoading, isFetching } =
    useGetAllMenuItemsQuery();

  // ✅ data đã filter/sort như cũ
  const displayData = useMemo(() => {
    if (!menuItems || !Array.isArray(menuItems)) return [];

    return menuItems
      .filter((item: MenuItemDataColumn) => {
        if (!item.isAvailable) return false;

        const matchesSearch =
          item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.description?.toLowerCase().includes(searchTerm.toLowerCase());

        const catName = item.category?.name?.toLowerCase() || "";
        const matchesCategory = selectedCategory === "all" || catName.includes(selectedCategory);

        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        if (sortBy === "price-low") return parseFloat(a.price) - parseFloat(b.price);
        if (sortBy === "price-high") return parseFloat(b.price) - parseFloat(a.price);
        return (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
      });
  }, [menuItems, searchTerm, selectedCategory, sortBy]);

  // ✅ pagination state
  const [page, setPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // ✅ mỗi khi filter/sort/search đổi -> reset về 12 món đầu
  useEffect(() => {
    setPage(1);
  }, [searchTerm, selectedCategory, sortBy]);

  // ✅ chỉ render đúng số item theo page
  const pagedData = useMemo(() => {
    return displayData.slice(0, page * pageSize);
  }, [displayData, page]);

  const hasMore = pagedData.length < displayData.length;

  const loadMore = useCallback(() => {
    if (isLoadingMore || isFetching || isLoading) return;
    if (!hasMore) return;

    setIsLoadingMore(true);

    // giả lập “loading” để thấy spinner xoay (vì data đang có sẵn)
    // Nếu sau này bạn load từ server theo page thì bỏ setTimeout, gọi API thật ở đây.
    setTimeout(() => {
      setPage((p) => p + 1);
      setIsLoadingMore(false);
    }, 600);
  }, [isLoadingMore, isFetching, isLoading, hasMore]);

  // ✅ pull-to-refresh: reset về 12 item + refetch
  const onRefresh = useCallback(async () => {
    setPage(1);
    await refetchMenuItems();
  }, [refetchMenuItems]);

  const ListFooter = useMemo(() => {
    if (!hasMore) return <View style={{ height: 24 }} />;
    if (!isLoadingMore) return <View style={{ height: 24 }} />;

    return (
      <Indicator size="small" inline text="Đang tải thêm..." className="py-4" />
    );
  }, [hasMore, isLoadingMore]);

  return (
    <>
      <HeaderDrawer position="right" icon={ListFilter} action={() => refetchMenuItems}>
        <SearchBarHolder
          placeholder="Tìm nhà hàng, món ăn..."
          onPress={() => router.push("/(shared)/search")}
        />
      </HeaderDrawer>

      <View className="flex-1">
        {isLoading ? (
          <Indicator />
        ) : (
          <FlatList
            data={pagedData}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
            contentContainerStyle={{ gap: 12, paddingVertical: 16, paddingBottom: 100 }}
            showsVerticalScrollIndicator={true} // ✅ bật thanh kéo nếu bạn muốn thấy
            onEndReached={loadMore}
            onEndReachedThreshold={0.4}
            ListFooterComponent={ListFooter}
            onRefresh={onRefresh}
            refreshing={isFetching && !isLoadingMore}
            renderItem={({ item }) => (
              <View style={{ flex: 1 }}>
                <MenuItemCard item={item} onSelectItem={setSelectedItem} selectedItem={selectedItem} />
              </View>
            )}
            ListEmptyComponent={
              <Blank
                icon={Utensils}
                title="Không tìm thấy món ăn"
                description="Thử thay đổi bộ lọc hoặc tìm kiếm khác."
                className="py-12"
              />
            }
          />
        )}
      </View>
    </>
  );
}


export function MenuTabScreenX() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [selectedItem, setSelectedItem] = useState<MenuItemDataColumn | null>(null);

  const {
    data: menuItems, // Để nguyên để check fetch xong chưa
    refetch: refetchMenuItems,
    isLoading,
    isFetching,
  } = useGetAllMenuItemsQuery();

  // Xử lý logic lọc an toàn
  const displayData = useMemo(() => {
    // FIX: Kiểm tra nếu menuItems chưa có hoặc không phải mảng thì trả về mảng rỗng ngay
    if (!menuItems || !Array.isArray(menuItems)) return [];

    return menuItems
      .filter((item: MenuItemDataColumn) => {
        if (!item.isAvailable) return false;

        const matchesSearch =
          item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.description?.toLowerCase().includes(searchTerm.toLowerCase());

        // Category filter logic... (giữ nguyên của bạn)
        const catName = item.category?.name?.toLowerCase() || '';
        const matchesCategory = selectedCategory === 'all' || catName.includes(selectedCategory);

        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return parseFloat(a.price) - parseFloat(b.price);
        if (sortBy === 'price-high') return parseFloat(b.price) - parseFloat(a.price);
        return (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
      });
  }, [menuItems, searchTerm, selectedCategory, sortBy]);

  return (
    <>
      <HeaderDrawer position="right" icon={ListFilter} action={() => refetchMenuItems}>
        <SearchBarHolder
          placeholder="Tìm nhà hàng, món ăn..."
          onPress={() => router.push('/(shared)/search')}
        />
      </HeaderDrawer>
      <View className="flex-1">
        {isLoading ? (
          <Indicator/>
        ) : (
          <FlatList
            data={displayData}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
            contentContainerStyle={{ gap: 12, paddingVertical: 16, paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
            onRefresh={refetchMenuItems}
            refreshing={isFetching}
            renderItem={({ item }) => (
              <View style={{ flex: 1 }}>
                <MenuItemCard
                  item={item}
                  onSelectItem={setSelectedItem}
                  selectedItem={selectedItem}
                />
              </View>
            )}
            ListEmptyComponent={
              <Blank
                icon={Utensils}
                title="Không tìm thấy món ăn"
                description="Thử thay đổi bộ lọc hoặc tìm kiếm khác."
                className="py-12"
              />
            }
          />
        )}
      </View>
      {/*<ScrollView className="flex-1 bg-background">*/}
      {/*  {isLoading ? (*/}
      {/*    <View className="flex-1"/>*/}
      {/*  ) : (*/}
      {/*    <View className="grid grid-cols-2 gap-6">*/}
      {/*      {table.map((row: any) => {*/}
      {/*        const item = row;*/}
      {/*        return (*/}
      {/*          <MenuItemCard*/}
      {/*            key={item.id}*/}
      {/*            item={item}*/}
      {/*            onSelectItem={setSelectedItem}*/}
      {/*            selectedItem={selectedItem}*/}
      {/*          />*/}
      {/*        );*/}
      {/*      })}*/}
      {/*    </View>*/}
      {/*  )}*/}
      {/*</ScrollView>*/}
    </>
  );
}

export function MenuTabScreenx() {
  // const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [selectedItem, setSelectedItem] = useState<MenuItemDataColumn | null>(null);

  const {
    data: menuItems = [],
    refetch: refetchMenuItems,
    error,
    isLoading
  } = useGetAllMenuItemsQuery();

  // useEffect(() => {
  //   // Redirect to the restaurant menu page
  //   // router.replace('/(restaurant)/menu');
  // }, []);

  const table = useMemo(() => {
    const filtered = menuItems.filter((item: MenuItemDataColumn) => {
      // Only show available items
      if (!item.isAvailable) return false;

      const matchesSearch =
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory =
        selectedCategory === 'all' ||
        (selectedCategory === 'appetizer' && item.category?.name?.toLowerCase().includes('kha')) ||
        (selectedCategory === 'main' && item.category?.name?.toLowerCase().includes('chính')) ||
        (selectedCategory === 'soup' &&
          (item.category?.name?.toLowerCase().includes('súp') ||
            item.category?.name?.toLowerCase().includes('canh'))) ||
        (selectedCategory === 'dessert' && item.category?.name?.toLowerCase().includes('tráng')) ||
        (selectedCategory === 'beverage' && item.category?.name?.toLowerCase().includes('uống'));

      return matchesSearch && matchesCategory;
    });

    // Sort items
    filtered.sort((a: MenuItemDataColumn, b: MenuItemDataColumn) => {
      switch (sortBy) {
        case 'price-low':
          return parseFloat(a.price) - parseFloat(b.price);
        case 'price-high':
          return parseFloat(b.price) - parseFloat(a.price);
        case 'name':
          return a.name.localeCompare(b.name);
        case 'popular':
        default:
          // Sort by featured first, then by display order
          if (a.isFeatured && !b.isFeatured) return -1;
          if (!a.isFeatured && b.isFeatured) return 1;
          return (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
      }
    });

    return filtered;
  }, [menuItems, searchTerm, selectedCategory, sortBy]);

  return (
    <>
      <HeaderDrawer
        position="right"
        icon={ListFilter}
        action={() => refetchMenuItems}>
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
        {isLoading ? (
          <View className="flex-1"/>
        ) : (
          <View className="grid grid-cols-2 gap-6">
            {table.map((row: any) => {
              const item = row;
              return (
                <MenuItemCard
                  key={item.id}
                  item={item}
                  onSelectItem={setSelectedItem}
                  selectedItem={selectedItem}
                />
              );
            })}
          </View>
        )}
      </ScrollView>
    </>
  );
}
