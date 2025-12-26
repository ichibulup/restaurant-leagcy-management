import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, View, ActivityIndicator, FlatList } from 'react-native';
import { router, useRouter } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { ArrowLeft, ListFilter, Search, ShoppingCart, Utensils } from 'lucide-react-native';
import { MenuItemCard } from '@/components/element/menu';
import { SearchBarHolder } from '@/components/element/search-bar';
import { HeaderDrawer } from '@/components/layout/header';
import { MenuItemDataColumn } from '@/constants/interfaces';
import { useGetAllMenuItemsQuery } from '@/state/api';

export default function MenuTabScreen() {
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

  // Loading state trung tâm
  // if (isLoading) {
  //   return (
  //     <View className="flex-1 items-center justify-center bg-background">
  //       <ActivityIndicator size="large" color="#f97316" />
  //       <Text className="mt-2 text-muted-foreground">Đang tải thực đơn...</Text>
  //     </View>
  //   );
  // }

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
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" />
          </View>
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
              <View className="items-center justify-center py-20">
                <Icon as={Utensils} size={48} className="text-muted-foreground/20" />
                <Text className="mt-4 font-medium text-muted-foreground">
                  Không tìm thấy món ăn nào
                </Text>
              </View>
            }
          />
        )}
      </View>
    </>
  );
}
