import React, { useMemo, useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { HeaderStack } from '@/components/layout/header';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RefreshCcw, ArrowLeft, Package, Clock } from 'lucide-react-native';
import { useGetMyOrdersQuery } from '@/state/api';
import {
  Blank,
  Indicator,
} from '@/components/layout/indicator';
import {
  formatCurrency,
  formatDateTime,
  getOrderDate,
  getOrderId,
  getOrderItemCount,
  getOrderTotal,
} from '@/lib/utils/formatters';
import { DeliveryStatus, Order, OrderStatus, OrderType } from '@/constants/interfaces';
import {
  getDeliveryStatusLabelCustomer,
  getDeliveryStatusVariant,
  getOrderStatusLabel,
  getOrderStatusVariant,
  getOrderTypeLabel,
  normalizeDeliveryStatus,
  normalizeOrderStatus,
  normalizeOrderType,
} from '@/lib/utils/renderers';

const STATUS_FILTERS: Array<{ value: 'all' | OrderStatus; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: OrderStatus.pending, label: 'Chờ xác nhận' },
  { value: OrderStatus.confirmed, label: 'Đã xác nhận' },
  { value: OrderStatus.preparing, label: 'Đang chuẩn bị' },
  { value: OrderStatus.ready, label: 'Sẵn sàng' },
  { value: OrderStatus.served, label: 'Đã phục vụ' },
  { value: OrderStatus.completed, label: 'Hoàn thành' },
  { value: OrderStatus.cancelled, label: 'Đã hủy' },
];

type OrderRecord = Partial<Order> &
  Record<string, unknown> & {
    delivery?: { status?: DeliveryStatus | string | null } | null;
    deliveryStatus?: DeliveryStatus | string | null;
  };

export default function OrderHistoryScreen() {
  const router = useRouter();
  const { data, isLoading, isFetching, error, refetch } = useGetMyOrdersQuery();
  const [activeStatus, setActiveStatus] = useState<'all' | OrderStatus>('all');

  const orders = useMemo<OrderRecord[]>(() => {
    if (Array.isArray(data)) return data as OrderRecord[];
    if (Array.isArray((data as OrderRecord)?.data)) return (data as OrderRecord).data as OrderRecord[];
    if (Array.isArray((data as OrderRecord)?.items)) return (data as OrderRecord).items as OrderRecord[];
    return [];
  }, [data]);

  const filteredOrders = useMemo(() => {
    if (activeStatus === 'all') return orders;
    return orders.filter((order) => normalizeOrderStatus(order?.status as string | undefined) === activeStatus);
  }, [activeStatus, orders]);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <Indicator text="Đang tải đơn hàng..." />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-destructive text-center mb-4">
            Không thể tải lịch sử đơn hàng
          </Text>
          <Button onPress={() => refetch()}>
            <RefreshCcw size={16} className="mr-2" />
            <Text>Thử lại</Text>
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <HeaderStack
        title="Lịch sử đơn hàng"
        position="sides"
        iconLeft={ArrowLeft}
        actionLeft={() => router.back()}
        iconRight={RefreshCcw}
        actionRight={() => refetch()}
      />

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={isFetching} onRefresh={() => refetch()} />
        }
        className="flex-1"
      >
        <View className="px-4 pt-4">
          <Text className="text-xl font-bold">Đơn hàng của bạn</Text>
          <Text className="text-sm text-muted-foreground">
            Xem tất cả đơn hàng và trạng thái hiện tại
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-4 px-4"
        >
          <View className="flex-row gap-2">
            {STATUS_FILTERS.map((filter) => (
              <Button
                key={filter.value}
                variant={activeStatus === filter.value ? 'default' : 'outline'}
                size="sm"
                onPress={() => setActiveStatus(filter.value)}
              >
                <Text>{filter.label}</Text>
              </Button>
            ))}
          </View>
        </ScrollView>

        <View className="p-4">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-semibold">
              {activeStatus === 'all'
                ? `Tất cả đơn hàng (${filteredOrders.length})`
                : `Đơn hàng (${filteredOrders.length})`}
            </Text>
            <Button variant="ghost" size="sm" onPress={() => refetch()}>
              <RefreshCcw size={16} className="mr-2" />
              <Text>Làm mới</Text>
            </Button>
          </View>

          {filteredOrders.length === 0 ? (
            <Blank
              icon={Package}
              title="Chưa có đơn hàng"
              description="Hãy đặt món để bắt đầu."
              className="py-10"
            />
          ) : (
            filteredOrders.map((order, index) => {
              const orderId = getOrderId(order);
              const statusKey = normalizeOrderStatus(order?.status as string | undefined);
              const typeKey = normalizeOrderType(order?.orderType as string | undefined);
              const totalValue = getOrderTotal(order);
              const orderDate = getOrderDate(order);
              const formattedDate = orderDate
                ? formatDateTime({ date: orderDate as Date | string })
                : 'Không rõ thời gian';
              const itemCount = getOrderItemCount(order);
              const deliveryStatus =
                typeKey === OrderType.delivery
                  ? normalizeDeliveryStatus(order.delivery?.status ?? order.deliveryStatus)
                  : null;
              const statusLabel = deliveryStatus
                ? getDeliveryStatusLabelCustomer(deliveryStatus)
                : getOrderStatusLabel(statusKey);
              const statusVariant = deliveryStatus
                ? getDeliveryStatusVariant(deliveryStatus)
                : getOrderStatusVariant(statusKey);
              const orderTypeLabel = getOrderTypeLabel(typeKey, 'Đặt món');

              return (
                <Pressable
                  key={orderId || (order?.orderCode as string | undefined) || `order-${index}`}
                  onPress={() => {
                    if (!orderId) return;
                    router.push(`/(customer)/order/${orderId}` as any);
                  }}
                >
                  <Card className="mb-4">
                    <CardHeader>
                      <View className="flex-row items-start justify-between">
                        <View className="flex-1 mr-3">
                          <CardTitle className="text-base">
                            {orderId ? `Đơn hàng #${orderId.slice(-8).toUpperCase()}` : 'Đơn hàng'}
                          </CardTitle>
                          <CardDescription className="mt-1 flex-row items-center">
                            <Clock size={14} className="text-muted-foreground mr-1" />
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
                        <Text className="text-sm text-muted-foreground">{orderTypeLabel}</Text>
                        <Text className="text-base font-semibold text-primary">
                          {formatCurrency({ value: totalValue })}
                        </Text>
                      </View>
                      {itemCount > 0 && (
                        <Text className="text-xs text-muted-foreground">
                          {itemCount} món
                        </Text>
                      )}
                    </CardContent>
                  </Card>
                </Pressable>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
