import React, { useState, useMemo } from 'react';
import { View, ScrollView, RefreshControl, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { 
  Package, 
  Truck, 
  CheckCircle, 
  DollarSign,
  MapPin,
  Clock,
  Phone,
  Navigation,
  RefreshCcw,
  AlertCircle,
  Map
} from 'lucide-react-native';
import { useGetDeliveriesQuery, useGetDeliveryStaffQuery } from '@/state/api';
import { HeaderDrawer } from '@/components/layout/header';
import { Blank, Indicator } from '@/components/layout/indicator';
import { useUser } from '@/hooks/use-user';
import {
  Address,
  Delivery,
  DeliveryStatus,
  Order,
} from '@/constants/interfaces';
import {
  coerceNumber,
  formatAddress,
  formatCurrency,
  formatDateTime,
  getOrderCode,
  getOrderId,
} from '@/lib/utils/formatters';
import {
  getDeliveryStatusLabelStaff,
  getDeliveryStatusPriority,
  getDeliveryStatusVariant,
  normalizeDeliveryStatus,
} from '@/lib/utils/renderers';

type DeliveryRecord = Partial<Delivery> & {
  order?: (Partial<Order> & { address?: Address | null; customer?: { phoneNumber?: string | null } | null }) | null;
  restaurant?: { name?: string | null; address?: string | null } | null;
};

export default function DeliveryDashboardScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useUser();
  const userId = user?.id;

  const { data: staffData } = useGetDeliveryStaffQuery(userId ? { userId } : undefined, {
    skip: !userId,
  });
  const staffList = useMemo(() => {
    const payload = staffData as { data?: any[] } | null;
    return Array.isArray(payload?.data) ? payload?.data : [];
  }, [staffData]);
  const staffId = staffList[0]?.id ?? null;

  const { 
    data: deliveryData, 
    isLoading, 
    error, 
    refetch 
  } = useGetDeliveriesQuery(staffId ? { deliveryStaffId: staffId } : undefined, {
    skip: !staffId,
  });

  const deliveryOrders = useMemo<DeliveryRecord[]>(() => {
    const payload = deliveryData as { data?: DeliveryRecord[] } | null;
    return Array.isArray(payload?.data) ? payload?.data : [];
  }, [deliveryData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  // Calculate statistics
  const statistics = useMemo(() => {
    const assigned = deliveryOrders.filter((o) => normalizeDeliveryStatus(o.status) === DeliveryStatus.assigned).length;
    const inProgress = deliveryOrders.filter((o) => {
      const status = normalizeDeliveryStatus(o.status);
      return status === DeliveryStatus.pickedUp || status === DeliveryStatus.inTransit || status === DeliveryStatus.accepted;
    }).length;
    const completed = deliveryOrders.filter((o) => normalizeDeliveryStatus(o.status) === DeliveryStatus.delivered).length;
    const totalEarnings = deliveryOrders
      .filter((o) => normalizeDeliveryStatus(o.status) === DeliveryStatus.delivered)
      .reduce((sum, o) => sum + coerceNumber(o.deliveryFee), 0);

    return { assigned, inProgress, completed, totalEarnings };
  }, [deliveryOrders]);

  // Active deliveries (ASSIGNED, PICKED_UP, ON_THE_WAY)
  const activeDeliveries = useMemo(() => {
    return deliveryOrders
      .filter((o) => {
        const status = normalizeDeliveryStatus(o.status);
        return status === DeliveryStatus.assigned || status === DeliveryStatus.pickedUp || status === DeliveryStatus.inTransit || status === DeliveryStatus.accepted;
      })
      .sort((a, b) => {
        const aStatus = normalizeDeliveryStatus(a.status) ?? DeliveryStatus.assigned;
        const bStatus = normalizeDeliveryStatus(b.status) ?? DeliveryStatus.assigned;
        return getDeliveryStatusPriority(aStatus) - getDeliveryStatusPriority(bStatus);
      });
  }, [deliveryOrders]);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <Indicator text="Đang tải đơn giao hàng..." />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center p-6">
          <AlertCircle size={48} className="text-destructive mb-4" />
          <Text className="text-lg font-semibold text-center mb-2">
            Không thể tải đơn giao hàng
          </Text>
          <Text className="text-muted-foreground text-center mb-4">
            Vui lòng thử lại sau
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
    <>
      <HeaderDrawer position="right" icon={Map} action={() => {}} title="Quản lý giao hàng" />
      {/*<View className="flex-1 bg-background">*/}
      {/* Header */}
      {/*<View className="flex-row items-center justify-between border-b border-border p-4">*/}
      {/*  <View>*/}
      {/*    <Text className="text-2xl font-bold">Dashboard</Text>*/}
      {/*    <Text className="text-sm text-muted-foreground">Quản lý giao hàng</Text>*/}
      {/*  </View>*/}
      {/*  <Pressable onPress={() => router.push('/(deliver)/map' as any)}>*/}
      {/*    <MapIcon size={24} className="text-primary" />*/}
      {/*  </Pressable>*/}
      {/*</View>*/}

      <ScrollView
        className="flex-1"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View className="p-4">
          {/* Statistics Cards */}
          <View className="mb-4 flex-row flex-wrap gap-4">
            <Card className="min-w-[45%] flex-1">
              <CardContent className="items-center pt-4">
                <Package size={24} className="mb-2 text-blue-600" />
                <Text className="text-2xl font-bold">{statistics.assigned}</Text>
                <Text className="text-center text-xs text-muted-foreground">Đơn mới</Text>
              </CardContent>
            </Card>

            <Card className="min-w-[45%] flex-1">
              <CardContent className="items-center pt-4">
                <Truck size={24} className="mb-2 text-orange-600" />
                <Text className="text-2xl font-bold">{statistics.inProgress}</Text>
                <Text className="text-center text-xs text-muted-foreground">Đang giao</Text>
              </CardContent>
            </Card>

            <Card className="min-w-[45%] flex-1">
              <CardContent className="items-center pt-4">
                <CheckCircle size={24} className="mb-2 text-green-600" />
                <Text className="text-2xl font-bold">{statistics.completed}</Text>
                <Text className="text-center text-xs text-muted-foreground">Hoàn thành</Text>
              </CardContent>
            </Card>

            <Card className="min-w-[45%] flex-1">
              <CardContent className="items-center pt-4">
                <DollarSign size={24} className="mb-2 text-primary" />
                <Text className="text-lg font-bold">
                  {(statistics.totalEarnings / 1000).toFixed(0)}k
                </Text>
                <Text className="text-center text-xs text-muted-foreground">Thu nhập</Text>
              </CardContent>
            </Card>
          </View>

          {/* Active Deliveries */}
          <Card className="mb-4">
            <CardHeader>
              <View className="flex-row items-center justify-between">
                <CardTitle>Đơn đang giao ({activeDeliveries.length})</CardTitle>
                <Button variant="ghost" size="sm" onPress={() => refetch()}>
                  <RefreshCcw size={16} />
                </Button>
              </View>
            </CardHeader>
            <CardContent>
              {activeDeliveries.length === 0 ? (
                <Blank
                  icon={Package}
                  title="Không có đơn đang giao"
                  description="Các đơn giao hàng mới sẽ xuất hiện ở đây."
                  className="py-8"
                />
              ) : (
                <View className="space-y-4">
                  {activeDeliveries.map((delivery, index) => {
                    const status = normalizeDeliveryStatus(delivery.status) ?? DeliveryStatus.assigned;
                    const order = delivery.order ?? null;
                    const orderCode = getOrderCode(order ?? {}) || getOrderId(order ?? {}) || delivery.orderId;
                    const assignedAtLabel = delivery.assignedAt
                      ? formatDateTime({ date: delivery.assignedAt })
                      : 'Chưa có thời gian';
                    const addressLabel = formatAddress(order?.address ?? null);
                    const deliveryFee = formatCurrency({ value: coerceNumber(delivery.deliveryFee) });
                    const contactPhone =
                      order?.address?.recipientPhone ||
                      order?.customer?.phoneNumber ||
                      '';

                    return (
                    <React.Fragment key={delivery.id ?? `${orderCode}-${index}`}>
                      <Pressable
                        onPress={() => {
                          if (order?.id) {
                            router.push(`/(protected)/order/${order.id}` as any);
                          }
                        }}
                        className="active:opacity-70">
                        <View className="space-y-3">
                          {/* Header */}
                          <View className="flex-row items-start justify-between">
                            <View className="flex-1">
                              <Text className="text-base font-semibold">
                                Đơn #{orderCode}
                              </Text>
                              <Text className="mt-1 text-xs text-muted-foreground">
                                {assignedAtLabel}
                              </Text>
                            </View>
                            <Badge variant={getDeliveryStatusVariant(status)}>
                              <Text>{getDeliveryStatusLabelStaff(status)}</Text>
                            </Badge>
                          </View>

                          {/* Restaurant Info */}
                          <View className="flex-row items-start">
                            <MapPin size={16} className="mr-2 mt-0.5 text-muted-foreground" />
                            <View className="flex-1">
                              <Text className="text-sm font-medium">
                                {delivery.restaurant?.name || 'Nhà hàng'}
                              </Text>
                              <Text className="mt-1 text-xs text-muted-foreground">
                                {delivery.restaurant?.address || 'Địa chỉ không có'}
                              </Text>
                            </View>
                          </View>

                          {/* Delivery Address */}
                          <View className="flex-row items-start">
                            <Navigation size={16} className="mr-2 mt-0.5 text-primary" />
                            <View className="flex-1">
                              <Text className="text-sm font-medium">Giao đến</Text>
                              <Text className="mt-1 text-xs text-muted-foreground">
                                {addressLabel || 'Địa chỉ không có'}
                              </Text>
                            </View>
                          </View>

                          {/* Customer Phone */}
                          {contactPhone ? (
                            <View className="flex-row items-center">
                              <Phone size={16} className="mr-2 text-primary" />
                              <Text className="text-sm text-primary">
                                {contactPhone}
                              </Text>
                            </View>
                          ) : null}

                          {/* Delivery Fee */}
                          <View className="flex-row items-center justify-between pt-2">
                            <View className="flex-row items-center">
                              <Clock size={14} className="mr-1 text-muted-foreground" />
                              <Text className="text-xs text-muted-foreground">
                                {delivery.estimatedTimeMin
                                  ? `${delivery.estimatedTimeMin} phút`
                                  : 'Chưa ước tính'}
                              </Text>
                            </View>
                            <Text className="font-semibold text-primary">
                              {deliveryFee}
                            </Text>
                          </View>

                          {/* Action Button */}
                          <Button
                            variant={status === DeliveryStatus.assigned ? 'default' : 'outline'}
                            size="sm"
                            className="w-full">
                            <Text>
                              {status === DeliveryStatus.assigned && 'Chờ nhận đơn'}
                              {status === DeliveryStatus.accepted && 'Đã nhận đơn'}
                              {status === DeliveryStatus.pickedUp && 'Đã lấy hàng'}
                              {status === DeliveryStatus.inTransit && 'Đang giao hàng'}
                            </Text>
                          </Button>
                        </View>
                      </Pressable>
                      {index < activeDeliveries.length - 1 && <Separator className="my-4" />}
                    </React.Fragment>
                  )})}
                </View>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          {/*<Card>*/}
          {/*  <CardHeader>*/}
          {/*    <CardTitle>Thao tác nhanh</CardTitle>*/}
          {/*  </CardHeader>*/}
          {/*  <CardContent className="space-y-2">*/}
          {/*    <Button*/}
          {/*      variant="outline"*/}
          {/*      className="w-full justify-start"*/}
          {/*      onPress={() => router.push('/(deliver)/map' as any)}>*/}
          {/*      <Map size={18} className="mr-2" />*/}
          {/*      <Text>Xem bản đồ</Text>*/}
          {/*    </Button>*/}

          {/*    <Button*/}
          {/*      variant="outline"*/}
          {/*      className="w-full justify-start"*/}
          {/*      onPress={() => router.push('/(customer)/orders' as any)}>*/}
          {/*      <Package size={18} className="mr-2" />*/}
          {/*      <Text>Lịch sử giao hàng</Text>*/}
          {/*    </Button>*/}
          {/*  </CardContent>*/}
          {/*</Card>*/}
        </View>
      </ScrollView>
      {/*</View>*/}
    </>
  );
}
