import React, { useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import {
  Bike,
  CalendarCheck,
  Clock,
  Menu,
  Package,
  Receipt,
  RefreshCcw,
  ShoppingBag,
  ShoppingCart,
  Users,
} from 'lucide-react-native';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/element/tabs';
import { Text } from '@/components/ui/text';
import {
  useGetMyOrderQuery,
  // useGetMyOrderMutation,
  useGetMyReservationsQuery,
  useGetPurchaseOrdersQuery,
} from '@/state/api';
import {
  Order,
  OrderItem,
  OrderType,
  DeliveryStatus,
  Payment,
  PurchaseOrder,
  Reservation,
} from '@/constants/interfaces';
import {
  Blank,
  Indicator,
} from '@/components/layout/indicator';
import {
  formatCurrency,
  formatDateTime,
  getArrayData,
  getOrderCode,
  getOrderDate,
  getOrderId,
  getOrderItemCount,
  getOrderStatusValue,
  getOrderTotal,
  getOrderTypeValue,
  getPaymentStatusValue,
  getPurchaseOrderDate,
  getPurchaseOrderItemsCount,
  getPurchaseOrderStatusValue,
  getPurchaseOrderTotal,
  getReservationDate,
  getReservationId,
  getReservationPartySize,
  getReservationStatusValue,
  getReservationTableNumber,
  hasCompletedPayment,
  toStringValue,
  toTimestamp,
} from '@/lib/utils/formatters';
import { useUser } from '@/hooks/use-user';
import { useRestaurant } from '@/hooks/use-organization';
import { HeaderDrawer } from '@/components/layout/header';
import {
  getDeliveryStatusLabel,
  getDeliveryStatusVariant,
  getOrderStatusLabel,
  getOrderStatusVariant,
  getPaymentStatusLabel,
  getPaymentStatusVariant,
  getPurchaseStatusLabel,
  getPurchaseStatusVariant,
  getReservationStatusLabelOrder,
  getReservationStatusVariant,
  normalizeDeliveryStatus,
  normalizeOrderStatus,
  normalizeOrderType,
  normalizePaymentStatus,
  normalizePurchaseStatus,
  normalizeReservationStatus,
} from '@/lib/utils/renderers';
import { OrderDelivery } from '@/components/element/order';

type OrderTab = 'delivery' | 'reservation' | 'grocery';

type OrderRecord = Partial<Order> & {
  items?: OrderItem[] | null;
  orderItems?: OrderItem[] | null;
  payments?: Payment[] | null;
  payment?: Payment | null;
  delivery?: { status?: DeliveryStatus | string | null } | null;
  deliveryStatus?: DeliveryStatus | string | null;
};

type ReservationRecord = Partial<Reservation> & Record<string, unknown>;

type PurchaseOrderRecord = Partial<PurchaseOrder> & Record<string, unknown>;

export default function OrderScreen() {
  const router = useRouter();
  const { user } = useUser();
  const { restaurantId } = useRestaurant();
  const userId = user?.id;
  const [activeTab, setActiveTab] = useState<OrderTab>('delivery');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const {
    data: ordersData,
    isLoading: ordersLoading,
    isFetching: ordersFetching,
    refetch: refetchOrders,
  } = useGetMyOrderQuery(
    { customerId: userId },
    {
      skip: !userId,
      pollingInterval: activeTab === 'delivery' ? 15000 : 0,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    }
  );

  const {
    data: reservationsData,
    isLoading: reservationsLoading,
    isFetching: reservationsFetching,
    refetch: refetchReservations,
  } = useGetMyReservationsQuery(undefined, { skip: !userId });

  const purchaseQuery = useMemo(() => {
    if (restaurantId) return { restaurantId };
    if (userId) return { createdById: userId };
    return null;
  }, [restaurantId, userId]);

  const {
    data: purchaseOrdersData,
    isLoading: purchaseOrdersLoading,
    isFetching: purchaseOrdersFetching,
    refetch: refetchPurchaseOrders,
  } = useGetPurchaseOrdersQuery(purchaseQuery ?? undefined, {
    skip: !purchaseQuery,
  });

  const orders = useMemo<OrderRecord[]>(() => getArrayData<OrderRecord>(ordersData), [ordersData]);

  const reservations = useMemo<ReservationRecord[]>(
    () => getArrayData<ReservationRecord>(reservationsData),
    [reservationsData]
  );

  const purchaseOrders = useMemo<PurchaseOrderRecord[]>(
    () => getArrayData<PurchaseOrderRecord>(purchaseOrdersData),
    [purchaseOrdersData]
  );

  const deliveryOrders = useMemo(
    () =>
      orders
        .filter(
          (order) => normalizeOrderType(getOrderTypeValue(order)) === OrderType.delivery
        )
        .sort((a, b) => toTimestamp(getOrderDate(b)) - toTimestamp(getOrderDate(a))),
    [orders]
  );

  const paidDineInOrders = useMemo(
    () =>
      orders
        .filter(
          (order) =>
            normalizeOrderType(getOrderTypeValue(order)) === OrderType.dineIn &&
            hasCompletedPayment(order)
        )
        .sort((a, b) => toTimestamp(getOrderDate(b)) - toTimestamp(getOrderDate(a))),
    [orders]
  );

  const sortedReservations = useMemo(
    () =>
      [...reservations].sort(
        (a, b) => toTimestamp(getReservationDate(b)) - toTimestamp(getReservationDate(a))
      ),
    [reservations]
  );

  const sortedPurchaseOrders = useMemo(
    () =>
      [...purchaseOrders].sort(
        (a, b) => toTimestamp(getPurchaseOrderDate(b)) - toTimestamp(getPurchaseOrderDate(a))
      ),
    [purchaseOrders]
  );

  const onRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    await refetchOrders();
    setIsRefreshing(false);
  };

  return (
    <>
      <HeaderDrawer
        title="Đơn hàng"
        position="right"
        icon={ShoppingCart}
        action={() => router.push('/(customer)/cart')}
      />
      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as OrderTab)}
        className="flex-1 gap-0">
        <View className="border-b border-border bg-background p-4">
          <TabsList className="flex-row gap-2">
            <TabsTrigger value="delivery" className="h-full flex-1 items-center justify-center">
              {/*<Icon as={Bike} size={16} className="" />*/}
              <Text numberOfLines={1} className="text-center text-sm font-medium">
                Giao hàng
              </Text>
            </TabsTrigger>
            <TabsTrigger value="reservation" className="h-full flex-1 items-center justify-center">
              {/*<Icon as={CalendarCheck} size={16} className="" />*/}
              <Text numberOfLines={1} className="text-center text-sm font-medium">
                Đặt bàn
              </Text>
            </TabsTrigger>
            <TabsTrigger value="grocery" className="h-full flex-1 items-center justify-center">
              {/*<Icon as={ShoppingBag} size={16} className="" />*/}
              <Text numberOfLines={1} className="text-center text-sm font-medium">
                Tạp hoá
              </Text>
            </TabsTrigger>
          </TabsList>
        </View>

        <TabsContent value="delivery" className="flex-1">
          <ScrollView
            className="flex-1 bg-background"
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing && ordersFetching}
                onRefresh={onRefresh}
              />
            }>
            <View className="p-4">
              {/*<Text className="text-xl font-bold">Đơn giao hàng</Text>*/}
              {/*<Text className="text-sm text-muted-foreground">*/}
              {/*  Lịch sử các đơn giao online của bạn*/}
              {/*</Text>*/}

              {ordersLoading ? (
                <Indicator inline text="Đang tải đơn hàng..." className="py-10" />
              ) : deliveryOrders.length === 0 ? (
                <Blank
                  icon={Bike}
                  title="Chưa có đơn giao hàng"
                  description="Hãy đặt món để bắt đầu."
                  className="py-10"
                />
              ) : (
                <View className="gap-4">
                  {deliveryOrders.map((order, index) => {
                    const orderId = getOrderId(order);
                    const orderCode = getOrderCode(order);
                    const statusKey = normalizeOrderStatus(getOrderStatusValue(order));
                    const deliveryStatus = normalizeDeliveryStatus(
                      order.delivery?.status ?? order.deliveryStatus
                    );
                    const statusLabel = deliveryStatus
                      ? getDeliveryStatusLabel(deliveryStatus)
                      : getOrderStatusLabel(statusKey);
                    const statusVariant = deliveryStatus
                      ? getDeliveryStatusVariant(deliveryStatus)
                      : getOrderStatusVariant(statusKey);
                    const totalValue = getOrderTotal(order);
                    const itemCount = getOrderItemCount(order);
                    const orderDate = getOrderDate(order);
                    const formattedDate = orderDate
                      ? formatDateTime({ date: orderDate as Date | string })
                      : 'Không rõ thời gian';

                    return (
                      <OrderDelivery
                        key={orderId || `delivery-${index}`}
                        id={orderId}
                        code={orderCode}
                        variant={statusVariant}
                        label={statusLabel}
                        date={formattedDate}
                        value={totalValue}
                        count={itemCount}
                      />
                    );
                  })}
                </View>
              )}
            </View>
          </ScrollView>
        </TabsContent>

        <TabsContent value="reservation" className="flex-1">
          <ScrollView
            className="flex-1 bg-background"
            refreshControl={
              <RefreshControl
                refreshing={ordersFetching || reservationsFetching}
                onRefresh={() => {
                  if (!userId) return;
                  refetchOrders();
                  refetchReservations();
                }}
              />
            }>
            <View className="p-6">
              <Text className="text-xl font-bold">Lịch sử đặt bàn</Text>
              <Text className="text-sm text-muted-foreground">
                Theo dõi đặt bàn và hoá đơn đã thanh toán
              </Text>

              {reservationsLoading ? (
                <Indicator inline text="Đang tải đặt bàn..." className="py-10" />
              ) : sortedReservations.length === 0 ? (
                <Blank
                  icon={CalendarCheck}
                  title="Chưa có đặt bàn"
                  description="Đặt bàn để giữ chỗ tại nhà hàng."
                  className="py-10"
                />
              ) : (
                <View className="mt-4">
                  {sortedReservations.map((reservation, index) => {
                    const reservationId = getReservationId(reservation);
                    const statusKey = normalizeReservationStatus(
                      getReservationStatusValue(reservation)
                    );
                    const statusLabel = getReservationStatusLabelOrder(statusKey);
                    const statusVariant = getReservationStatusVariant(statusKey);
                    const reservationDate = getReservationDate(reservation);
                    const formattedDate = reservationDate
                      ? formatDateTime({ date: reservationDate as Date | string })
                      : 'Không rõ thời gian';
                    const partySize = getReservationPartySize(reservation);
                    const tableNumber = getReservationTableNumber(reservation);

                    return (
                      <Pressable
                        key={reservationId || `reservation-${index}`}
                        onPress={() => {
                          if (!reservationId) return;
                          router.push(`/(customer)/reservation/${reservationId}` as any);
                        }}>
                        <Card className="mb-4">
                          <CardHeader>
                            <View className="flex-row items-start justify-between">
                              <View className="mr-3 flex-1">
                                <CardTitle className="text-base">
                                  {reservationId
                                    ? `Đặt bàn #${reservationId.slice(-6).toUpperCase()}`
                                    : 'Đặt bàn'}
                                </CardTitle>
                                <CardDescription className="mt-1 flex-row items-center">
                                  <Clock size={14} className="mr-1 text-muted-foreground" />
                                  <Text className="text-sm text-muted-foreground">
                                    {formattedDate}
                                  </Text>
                                </CardDescription>
                              </View>
                              <Badge variant={statusVariant}>
                                <Text className="text-xs">{statusLabel}</Text>
                              </Badge>
                            </View>
                          </CardHeader>
                          <CardContent className="space-y-2">
                            <View className="flex-row items-center justify-between">
                              <View className="flex-row items-center">
                                <Users size={14} className="mr-2 text-muted-foreground" />
                                <Text className="text-sm text-muted-foreground">
                                  {partySize || 0} khách
                                </Text>
                              </View>
                              {tableNumber ? (
                                <Text className="text-sm font-medium">
                                  Bàn {String(tableNumber)}
                                </Text>
                              ) : null}
                            </View>
                          </CardContent>
                        </Card>
                      </Pressable>
                    );
                  })}
                </View>
              )}

              <View className="mt-6">
                <Text className="text-lg font-semibold">Hoá đơn đã thanh toán</Text>
                <Text className="text-sm text-muted-foreground">Các hoá đơn dùng tại nhà hàng</Text>

                {ordersLoading ? (
                  <Indicator inline text="Đang tải hoá đơn..." className="py-8" />
                ) : paidDineInOrders.length === 0 ? (
                  <Blank
                    icon={Receipt}
                    title="Chưa có hoá đơn đã thanh toán"
                    description="Hoá đơn sẽ hiển thị sau khi thanh toán tại nhà hàng."
                    className="py-8"
                  />
                ) : (
                  <View className="mt-4">
                    {paidDineInOrders.map((order, index) => {
                      const orderId = getOrderId(order);
                      const statusKey = normalizePaymentStatus(getPaymentStatusValue(order));
                      const statusLabel = getPaymentStatusLabel(statusKey, 'Đã thanh toán');
                      const statusVariant = getPaymentStatusVariant(statusKey, 'default');
                      const orderDate = getOrderDate(order);
                      const formattedDate = orderDate
                        ? formatDateTime({ date: orderDate as Date | string })
                        : 'Không rõ thời gian';

                      return (
                        <Pressable
                          key={orderId || `invoice-${index}`}
                          onPress={() => {
                            if (!orderId) return;
                            router.push(`/(customer)/order/${orderId}` as any);
                          }}>
                          <Card className="mb-4">
                            <CardHeader>
                              <View className="flex-row items-start justify-between">
                                <View className="mr-3 flex-1">
                                  <CardTitle className="text-base">
                                    {orderId
                                      ? `Hoá đơn #${orderId.slice(-8).toUpperCase()}`
                                      : 'Hoá đơn'}
                                  </CardTitle>
                                  <CardDescription className="mt-1 flex-row items-center">
                                    <Clock size={14} className="mr-1 text-muted-foreground" />
                                    <Text className="text-sm text-muted-foreground">
                                      {formattedDate}
                                    </Text>
                                  </CardDescription>
                                </View>
                                <Badge variant={statusVariant}>
                                  <Text className="text-xs">{statusLabel}</Text>
                                </Badge>
                              </View>
                            </CardHeader>
                            <CardContent className="space-y-2">
                              <View className="flex-row items-center justify-between">
                                <Text className="text-sm text-muted-foreground">Tại nhà hàng</Text>
                                <Text className="text-base font-semibold text-primary">
                                  {formatCurrency({ value: getOrderTotal(order) })}
                                </Text>
                              </View>
                            </CardContent>
                          </Card>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </View>
            </View>
          </ScrollView>
        </TabsContent>

        <TabsContent value="grocery" className="flex-1">
          <ScrollView
            className="flex-1 bg-background"
            refreshControl={
              <RefreshControl
                refreshing={purchaseOrdersFetching}
                onRefresh={() => {
                  if (!purchaseQuery) return;
                  refetchPurchaseOrders();
                }}
              />
            }>
            <View className="p-6">
              <Text className="text-xl font-bold">Lịch sử tạp hoá</Text>
              <Text className="text-sm text-muted-foreground">Nguyên liệu đã mua tại nhà hàng</Text>

              {purchaseOrdersLoading ? (
                <Indicator inline text="Đang tải đơn tạp hoá..." className="py-10" />
              ) : sortedPurchaseOrders.length === 0 ? (
                <Blank
                  icon={ShoppingBag}
                  title="Chưa có đơn tạp hoá"
                  description="Các đơn mua nguyên liệu sẽ hiển thị tại đây."
                  className="py-10"
                />
              ) : (
                <View className="mt-4">
                  {sortedPurchaseOrders.map((order, index) => {
                    const orderId = toStringValue(order?.id);
                    const statusKey = normalizePurchaseStatus(getPurchaseOrderStatusValue(order));
                    const statusLabel = getPurchaseStatusLabel(statusKey);
                    const statusVariant = getPurchaseStatusVariant(statusKey);
                    const orderDate = getPurchaseOrderDate(order);
                    const formattedDate = orderDate
                      ? formatDateTime({ date: orderDate as Date | string })
                      : 'Không rõ thời gian';
                    const totalValue = getPurchaseOrderTotal(order);
                    const itemsCount = getPurchaseOrderItemsCount(order);
                    const orderNumber =
                      (order as Record<string, unknown>)?.orderNumber ??
                      (order as Record<string, unknown>)?.order_number ??
                      null;

                    return (
                      <Card key={orderId || `grocery-${index}`} className="mb-4">
                        <CardHeader>
                          <View className="flex-row items-start justify-between">
                            <View className="mr-3 flex-1">
                              <CardTitle className="text-base">
                                {orderNumber
                                  ? `Đơn #${String(orderNumber)}`
                                  : orderId
                                    ? `Đơn #${orderId.slice(-6).toUpperCase()}`
                                    : 'Đơn mua'}
                              </CardTitle>
                              <CardDescription className="mt-1 flex-row items-center">
                                <Clock size={14} className="mr-1 text-muted-foreground" />
                                <Text className="text-sm text-muted-foreground">
                                  {formattedDate}
                                </Text>
                              </CardDescription>
                            </View>
                            <Badge variant={statusVariant}>
                              <Text className="text-xs">{statusLabel}</Text>
                            </Badge>
                          </View>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <View className="flex-row items-center justify-between">
                            <View className="flex-row items-center">
                              <Icon as={Package} size={14} className="mr-2 text-muted-foreground" />
                              <Text className="text-sm text-muted-foreground">
                                {itemsCount} mặt hàng
                              </Text>
                            </View>
                            <Text className="text-base font-semibold text-primary">
                              {formatCurrency({ value: totalValue })}
                            </Text>
                          </View>
                        </CardContent>
                      </Card>
                    );
                  })}
                </View>
              )}
            </View>
          </ScrollView>
        </TabsContent>
      </Tabs>
    </>
  );
}
