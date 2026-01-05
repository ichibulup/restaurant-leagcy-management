import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  ShoppingCart,
  ArrowLeft,
  ShoppingBag,
  Edit,
} from 'lucide-react-native';
import {
  useGetMyOrderQuery,
  useGetMyReservationsQuery,
} from '@/state/api';
import { HeaderStack } from '@/components/layout/header';
import { useCart } from '@/hooks/use-cart';
import { useUser } from '@/hooks/use-user';
import { Order, OrderItem, OrderStatus, OrderType, Reservation } from '@/constants/interfaces';
import { CartItemCard, MenuItemOrder } from '@/components/element/menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/element/tabs';
import { Blank, Indicator } from '@/components/layout/indicator';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import {
  formatCurrency,
  getOrderItemName,
  getOrderItemQuantity,
  getOrderItemTotal,
  getOrderItemUnitPrice,
  isCheckedInReservation,
} from '@/lib/utils/formatters';
import { Badge } from '@/components/ui/badge';

export default function CartScreen() {
  const router = useRouter();
  const { user } = useUser();
  const userId = user?.id;
  const {
    items: cart,
    isLoading: cartLoading,
    updateItemQuantity,
    removeItem,
  } = useCart(userId);
  const [orderType, setOrderType] = useState<OrderType>(OrderType.delivery);
  const [selectedMap, setSelectedMap] = useState<{ [key: string]: boolean }>({});
  const alertDialog = useAlertDialog();

  const { data: reservationsData } = useGetMyReservationsQuery(undefined, { skip: !userId });
  const { data: ordersData } = useGetMyOrderQuery({ customerId: userId }, { skip: !userId });

  const reservations = useMemo<Reservation[]>(() => {
    if (Array.isArray(reservationsData)) return reservationsData as Reservation[];
    const data = (reservationsData as { data?: Reservation[] } | null)?.data;
    if (Array.isArray(data)) return data;
    const items = (reservationsData as { items?: Reservation[] } | null)?.items;
    if (Array.isArray(items)) return items;
    return [];
  }, [reservationsData]);

  const checkedInReservation = useMemo(
    () => reservations.find((reservation) => isCheckedInReservation(reservation?.status)),
    [reservations]
  );

  const hasCheckedInReservation = Boolean(checkedInReservation);

  useEffect(() => {
    if (hasCheckedInReservation && orderType !== OrderType.dineIn) {
      setOrderType(OrderType.dineIn);
      return;
    }
    if (!hasCheckedInReservation && orderType === OrderType.dineIn) {
      setOrderType(OrderType.delivery);
    }
  }, [hasCheckedInReservation, orderType]);

  useEffect(() => {
    setSelectedMap((prev) => {
      const next: Record<string, boolean> = {};
      cart.forEach((item) => {
        next[item.id] = prev[item.id] ?? true;
      });
      return next;
    });
  }, [cart]);

  const orders = useMemo<Order[]>(() => {
    if (Array.isArray(ordersData)) return ordersData as Order[];
    const data = (ordersData as { data?: Order[] } | null)?.data;
    if (Array.isArray(data)) return data;
    const items = (ordersData as { items?: Order[] } | null)?.items;
    if (Array.isArray(items)) return items;
    return [];
  }, [ordersData]);

  const activeDineInOrder = useMemo(() => {
    return (
      orders.find((order) => {
        const extra = order as Order;
        const type = order?.orderType as OrderType;
        if (type !== OrderType.dineIn) return false;
        const status = order?.status as OrderStatus;
        return status !== OrderStatus.completed && status !== OrderStatus.cancelled;
      }) ?? null
    );
  }, [orders]);

  const orderedItems = useMemo<OrderItem[]>(() => {
    const orderWithItems = activeDineInOrder as Order & {
      items?: OrderItem[];
      orderItems?: OrderItem[];
    };
    const items = orderWithItems?.items ?? orderWithItems?.orderItems ?? [];
    return Array.isArray(items) ? items : [];
  }, [activeDineInOrder]);

  const selectedItems = useMemo(() => {
    return cart.filter((item) => selectedMap[item.id]);
  }, [cart, selectedMap]);

  const selectedCount = selectedItems.length;
  const cartIsEmpty = cart.length === 0;

  const toggleSelection = (itemId: string) => {
    setSelectedMap((prev) => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  const handleRemoveItem = (menuItemId: string) => {
    alertDialog.showAlert({
      title: 'Xóa món',
      description: 'Bạn có chắc muốn xóa món này khỏi giỏ hàng?',
      actions: [
        { label: 'Hủy', isCancel: true },
        {
          label: 'Xóa',
          variant: 'destructive',
          onPress: () => removeItem(menuItemId),
        },
      ],
    });
  };

  const handleProceed = () => {
    if (!userId) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: 'Vui lòng đăng nhập để tiếp tục',
      });
      return;
    }

    if (!cartIsEmpty && selectedItems.length === 0) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: 'Vui lòng chọn món trong giỏ hàng',
      });
      return;
    }

    const selectedIds = selectedItems.map((item) => item.id).join(',');
    router.push({
      pathname: '/(protected)/payment',
      params: {
        orderType,
        selected: selectedIds,
        mode: cartIsEmpty ? 'payment' : 'order',
      },
    } as any);
  };

  const handleTabChange = (value: string) => {
    if (value === 'grocery') return;
    if (hasCheckedInReservation && value === OrderType.delivery) return;
    setOrderType(value as OrderType);
  };

  const renderCartContent = () => (
    <ScrollView className="flex-1 p-4">
      {/* Cart Items */}
      <Card className="mb-4 gap-4 p-0">
        <CardHeader className="p-4 pb-0">
          <CardTitle>Món trong giỏ ({cart.length})</CardTitle>
          <CardDescription>Đã chọn {selectedCount} món</CardDescription>
        </CardHeader>
        <CardContent className="gap-4 px-4">
          {cart.length === 0 ? (
            <View className="py-6">
              <Blank
                icon={ShoppingCart}
                title="Giỏ hàng trống"
                description="Thêm món ăn vào giỏ hàng để đặt món."
                className="py-6"
              />
              <Button
                onPress={() => router.push('/(shared)/search' as any)}
                className="self-center">
                <Icon as={ShoppingBag} size={18} className="mr-2" />
                <Text>Khám phá thực đơn</Text>
              </Button>
            </View>
          ) : (
            cart.map((item, index) => (
              <React.Fragment key={item.id}>
                <CartItemCard
                  item={item}
                  checked={Boolean(selectedMap[item.id])}
                  onToggle={() => toggleSelection(item.id)}
                  onIncrease={() => {
                    if (item.menuItemId) {
                      updateItemQuantity(item.menuItemId, item.quantity + 1);
                    }
                  }}
                  onDecrease={() => {
                    if (item.menuItemId) {
                      updateItemQuantity(item.menuItemId, item.quantity - 1);
                    }
                  }}
                  onRemove={() => {
                    if (item.menuItemId) {
                      handleRemoveItem(item.menuItemId);
                    }
                  }}
                />
                {index < cart.length - 1 && <Separator />}
              </React.Fragment>
            ))
          )}
        </CardContent>
        <CardFooter className="flex-row items-center justify-between border-t border-border p-4">
          <Text className="font-semibold">Tổng cộng</Text>
          <Text className="text-xl font-bold text-primary">
            {/*{formatCurrency({ value: finalAmount })}*/}X
          </Text>
        </CardFooter>
      </Card>

      {orderType === OrderType.dineIn && (
        <>
          <Card className="mb-4 p-4">
            <CardHeader className="p-0">
              <View className="flex-col items-start justify-center gap-2">
                <View className="flex-1 pr-3">
                  <CardTitle>Món ăn đã đặt</CardTitle>
                </View>
                <View>
                  <CardDescription>{orderedItems.length} món</CardDescription>
                </View>
              </View>
            </CardHeader>
            <CardContent className="gap-4 p-0">
              {orderedItems.length === 0 ? (
                <Text className="text-sm text-muted-foreground">
                  Chưa có món đã gọi tại nhà hàng.
                </Text>
              ) : (
                orderedItems.map((item, index) => (
                  <MenuItemOrder
                    key={item.id ?? String(index)}
                    name={getOrderItemName(item)}
                    price={formatCurrency({ value: getOrderItemUnitPrice(item) })}
                    quantity={getOrderItemQuantity(item)}
                    note={item.specialInstructions}
                    total={formatCurrency({ value: getOrderItemTotal(item) })}
                  />
                ))
              )}
            </CardContent>
          </Card>
          {/*<Card className="mb-4">*/}
          {/*  <CardHeader>*/}
          {/*    <CardTitle>Món đã gọi</CardTitle>*/}
          {/*    <CardDescription>{orderedItems.length} món</CardDescription>*/}
          {/*  </CardHeader>*/}
          {/*  <CardContent className="space-y-3">*/}
          {/*    {orderedItems.length === 0 ? (*/}
          {/*      <Text className="text-sm text-muted-foreground">*/}
          {/*        Chưa có món đã gọi tại nhà hàng.*/}
          {/*      </Text>*/}
          {/*    ) : (*/}
          {/*      orderedItems.map((item, index) => (*/}
          {/*        <React.Fragment key={item?.id ?? String(index)}>*/}
          {/*          {index > 0 && <Separator />}*/}
          {/*          <View className="flex-row items-start justify-between">*/}
          {/*            <View className="flex-1 pr-4">*/}
          {/*              <Text className="mb-1 font-medium">{getOrderItemName(item)}</Text>*/}
          {/*              <Text className="text-sm text-muted-foreground">*/}
          {/*                Số lượng: {getOrderItemQuantity(item)}*/}
          {/*              </Text>*/}
          {/*              {item?.specialInstructions && (*/}
          {/*                <Text className="mt-1 text-xs text-muted-foreground">*/}
          {/*                  Ghi chú: {String(item.specialInstructions)}*/}
          {/*                </Text>*/}
          {/*              )}*/}
          {/*            </View>*/}
          {/*            <View className="items-end">*/}
          {/*              <Text className="text-sm text-muted-foreground">*/}
          {/*                {getOrderItemUnitPrice(item).toLocaleString('vi-VN')}₫ x{' '}*/}
          {/*                {getOrderItemQuantity(item)}*/}
          {/*              </Text>*/}
          {/*              <Text className="font-semibold">*/}
          {/*                {getOrderItemTotal(item).toLocaleString('vi-VN')}₫*/}
          {/*              </Text>*/}
          {/*            </View>*/}
          {/*          </View>*/}
          {/*        </React.Fragment>*/}
          {/*      ))*/}
          {/*    )}*/}
          {/*  </CardContent>*/}
          {/*</Card>*/}
        </>
      )}
    </ScrollView>
  );

  return (
    <>
      <HeaderStack
        // title={`Giỏ hàng (${cart.length})`}
        title="Giỏ hàng"
        position="sides"
        iconLeft={ArrowLeft}
        actionLeft={() => router.back()}
        iconRight={Edit}
      />
      {cartLoading ? (
        <Indicator />
      ) : (
        <>
          <Tabs value={orderType} onValueChange={handleTabChange} className="flex-1 gap-0">
            <View className="border-b border-border bg-background p-4">
              <TabsList className="flex-row gap-2">
                <TabsTrigger
                  value={OrderType.delivery}
                  className="h-full flex-1 items-center justify-center"
                  disabled={hasCheckedInReservation}>
                  <Text numberOfLines={1} className="text-center text-sm font-medium">
                    Giao hàng
                  </Text>
                </TabsTrigger>
                <TabsTrigger
                  value={OrderType.dineIn}
                  className="h-full flex-1 items-center justify-center"
                  disabled={!hasCheckedInReservation}>
                  <Text numberOfLines={1} className="text-center text-sm font-medium">
                    Tại chỗ
                  </Text>
                </TabsTrigger>
                <TabsTrigger
                  value="grocery"
                  className="h-full flex-1 items-center justify-center"
                  disabled>
                  <Text numberOfLines={1} className="text-center text-sm font-medium">
                    Tạp hoá
                  </Text>
                </TabsTrigger>
              </TabsList>
            </View>

            <TabsContent value={OrderType.delivery} className="flex-1">
              {renderCartContent()}
            </TabsContent>
            <TabsContent value={OrderType.dineIn} className="flex-1">
              {renderCartContent()}
            </TabsContent>
            <TabsContent value="grocery" className="flex-1">
              <View className="flex-1 items-center justify-center p-6">
                <ShoppingBag size={48} className="mb-3 text-muted-foreground" />
                <Text className="mb-2 text-lg font-semibold">Chưa phát triển</Text>
                <Text className="text-center text-muted-foreground">
                  Tính năng tạp hoá sẽ có trong phiên bản tiếp theo.
                </Text>
              </View>
            </TabsContent>
          </Tabs>
          <SafeAreaView edges={['bottom']} className="border-t border-border bg-background p-4 pb-0">
            <View className="flex-row items-center justify-between gap-4">
              <Button
                className="w-full"
                onPress={handleProceed}
                disabled={!cartIsEmpty && selectedItems.length === 0}>
                <Text>
                  {cartIsEmpty
                    ? 'Thanh toán'
                    : orderType === OrderType.dineIn
                      ? 'Gọi món'
                      : 'Đặt hàng'}
                </Text>
              </Button>
            </View>
          </SafeAreaView>
        </>
      )}
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
    </>
  );
}
