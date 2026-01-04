import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, View, FlatList } from 'react-native';
import { router, useRouter } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { ArrowLeft, ListFilter, Search, ShoppingCart, Utensils } from 'lucide-react-native';
import { MenuItemCard } from '@/components/element/menu';
import { SearchBarHolder } from '@/components/element/search-bar';
import { HeaderBack, HeaderDrawer } from '@/components/layout/header';
import { MenuItemDataColumn } from '@/constants/interfaces';
import { useGetAllMenuItemsQuery } from '@/state/api';
import { Blank, Indicator } from '@/components/layout/indicator';
import { useCart } from '@/hooks/use-cart';
import { useUser } from '@/hooks/use-user';
import { coerceNumber } from '@/lib/utils/formatters';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/element/tabs';

type MenuTab = 'food' | 'drink' | 'dessert' | 'grocery' | 'all';

export default function MenuTabScreen() {
  const [activeTab, setActiveTab] = useState<MenuTab>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [selectedItem, setSelectedItem] = useState<MenuItemDataColumn | null>(null);
  const { user } = useUser();
  const { addItem } = useCart(user?.id);
  const alertDialog = useAlertDialog();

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

  const handleAddToCart = async (item: MenuItemDataColumn) => {
    setSelectedItem(item);

    if (!user?.id) {
      alertDialog.showAlert({
        title: 'Cần đăng nhập',
        description: 'Vui lòng đăng nhập để thêm món vào giỏ hàng.',
      });
      return;
    }

    const added = await addItem(
      {
        menuItemId: item.id,
        itemName: item.name,
        unitPrice: coerceNumber(item.price),
        itemImage: item.imageUrl ?? null,
      },
      1
    );

    alertDialog.showAlert({
      title: added ? 'Đã thêm vào giỏ' : 'Không thể thêm món',
      description: added
        ? 'Món ăn đã được thêm vào giỏ hàng.'
        : 'Vui lòng thử lại sau.',
      actions: added
        ? [
            {
              label: 'Xem giỏ hàng',
              onPress: () => router.push('/(customer)/cart' as any),
            },
            { label: 'Tiếp tục', isCancel: true },
          ]
        : [{ label: 'Đóng', isCancel: true }],
    });
  };

  return (
    <>
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
      <HeaderBack icon={ShoppingCart} action={() => router.push('/(customer)/cart')}>
        <SearchBarHolder
          placeholder="Tìm món ăn..."
          onPress={() => router.push('/(shared)/search')}
        />
      </HeaderBack>
      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as MenuTab)}
        className="flex-1 gap-0">
        <View className="border-b border-border bg-background p-4">
          <TabsList className="flex-row gap-2">
            <TabsTrigger value="all" className="h-full flex-1 items-center justify-center">
              <Text numberOfLines={1} className="text-center text-sm font-medium">
                Tất cả
              </Text>
            </TabsTrigger>
            <TabsTrigger value="food" className="h-full flex-1 items-center justify-center">
              <Text numberOfLines={1} className="text-center text-sm font-medium">
                Món chính
              </Text>
            </TabsTrigger>
            <TabsTrigger value="drink" className="h-full flex-1 items-center justify-center">
              <Text numberOfLines={1} className="text-center text-sm font-medium">
                Đồ uống
              </Text>
            </TabsTrigger>
            <TabsTrigger value="dessert" className="h-full flex-1 items-center justify-center">
              <Text numberOfLines={1} className="text-center text-sm font-medium">
                Tráng miệng
              </Text>
            </TabsTrigger>
          </TabsList>
        </View>
        <TabsContent value="all" className="flex-1">
          {isLoading ? (
            <Indicator />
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
                <View className="flex-1">
                  <MenuItemCard
                    item={item}
                    onSelectItem={handleAddToCart}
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
        </TabsContent>
      </Tabs>
    </>
  );
}
