import React, { useState, useMemo } from 'react';
import { View, ScrollView, RefreshControl, ActivityIndicator, Pressable } from 'react-native';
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
  Map as MapIcon
} from 'lucide-react-native';
import { useGetDeliveryOrdersQuery } from '@/state/api';
import { EmptyState } from '@/components/empty-state';

const STATUS_COLORS: Record<string, 'default' | 'secondary' | 'destructive'> = {
  ASSIGNED: 'secondary',
  PICKED_UP: 'default',
  ON_THE_WAY: 'default',
  DELIVERED: 'default',
};

const STATUS_LABELS: Record<string, string> = {
  ASSIGNED: 'Đã nhận',
  PICKED_UP: 'Đã lấy hàng',
  ON_THE_WAY: 'Đang giao',
  DELIVERED: 'Đã giao',
};

export default function DeliveryDashboardScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const { 
    data: deliveryOrders = [], 
    isLoading, 
    error, 
    refetch 
  } = {
    data: [],
    isLoading: false,
    error: null,
    refetch: async () => {},
  };
  // } = useGetDeliveryOrdersQuery();

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  // Calculate statistics
  const statistics = useMemo(() => {
    const assigned = deliveryOrders.filter((o: any) => o.deliveryStatus === 'ASSIGNED').length;
    const inProgress = deliveryOrders.filter((o: any) => 
      ['PICKED_UP', 'ON_THE_WAY'].includes(o.deliveryStatus)
    ).length;
    const completed = deliveryOrders.filter((o: any) => o.deliveryStatus === 'DELIVERED').length;
    const totalEarnings = deliveryOrders
      .filter((o: any) => o.deliveryStatus === 'DELIVERED')
      .reduce((sum: number, o: any) => sum + (o.order?.deliveryFee || 0), 0);

    return { assigned, inProgress, completed, totalEarnings };
  }, [deliveryOrders]);

  // Active deliveries (ASSIGNED, PICKED_UP, ON_THE_WAY)
  const activeDeliveries = useMemo(() => {
    return deliveryOrders
      .filter((o: any) => ['ASSIGNED', 'PICKED_UP', 'ON_THE_WAY'].includes(o.deliveryStatus))
      .sort((a: any, b: any) => {
        const statusPriority: Record<string, number> = {
          ON_THE_WAY: 1,
          PICKED_UP: 2,
          ASSIGNED: 3,
        };
        return statusPriority[a.deliveryStatus] - statusPriority[b.deliveryStatus];
      });
  }, [deliveryOrders]);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
          <Text className="text-muted-foreground mt-4">Đang tải đơn giao hàng...</Text>
        </View>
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
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row items-center justify-between p-4 border-b border-border">
        <View>
          <Text className="text-2xl font-bold">Dashboard</Text>
          <Text className="text-sm text-muted-foreground">Quản lý giao hàng</Text>
        </View>
        <Pressable onPress={() => router.push('/(deliver)/map' as any)}>
          <MapIcon size={24} className="text-primary" />
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View className="p-6">
          {/* Statistics Cards */}
          <View className="flex-row flex-wrap mb-4 gap-2">
            <Card className="flex-1 min-w-[45%]">
              <CardContent className="pt-4 items-center">
                <Package size={24} className="text-blue-600 mb-2" />
                <Text className="text-2xl font-bold">{statistics.assigned}</Text>
                <Text className="text-xs text-muted-foreground text-center">Đơn mới</Text>
              </CardContent>
            </Card>

            <Card className="flex-1 min-w-[45%]">
              <CardContent className="pt-4 items-center">
                <Truck size={24} className="text-orange-600 mb-2" />
                <Text className="text-2xl font-bold">{statistics.inProgress}</Text>
                <Text className="text-xs text-muted-foreground text-center">Đang giao</Text>
              </CardContent>
            </Card>

            <Card className="flex-1 min-w-[45%]">
              <CardContent className="pt-4 items-center">
                <CheckCircle size={24} className="text-green-600 mb-2" />
                <Text className="text-2xl font-bold">{statistics.completed}</Text>
                <Text className="text-xs text-muted-foreground text-center">Hoàn thành</Text>
              </CardContent>
            </Card>

            <Card className="flex-1 min-w-[45%]">
              <CardContent className="pt-4 items-center">
                <DollarSign size={24} className="text-primary mb-2" />
                <Text className="text-lg font-bold">
                  {(statistics.totalEarnings / 1000).toFixed(0)}k
                </Text>
                <Text className="text-xs text-muted-foreground text-center">Thu nhập</Text>
              </CardContent>
            </Card>
          </View>

          {/* Active Deliveries */}
          <Card className="mb-4">
            <CardHeader>
              <View className="flex-row items-center justify-between">
                <CardTitle>Đơn đang giao ({activeDeliveries.length})</CardTitle>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onPress={() => refetch()}
                >
                  <RefreshCcw size={16} />
                </Button>
              </View>
            </CardHeader>
            <CardContent>
              {activeDeliveries.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="Không có đơn đang giao"
                  description="Các đơn giao hàng mới sẽ xuất hiện ở đây"
                />
              ) : (
                <View className="space-y-4">
                  {activeDeliveries.map((delivery: any, index: number) => (
                    <React.Fragment key={delivery.deliveryId}>
                      <Pressable
                        onPress={() => router.push(`/(deliver)/orders/${delivery.order.orderId}` as any)}
                        className="active:opacity-70"
                      >
                        <View className="space-y-3">
                          {/* Header */}
                          <View className="flex-row items-start justify-between">
                            <View className="flex-1">
                              <Text className="font-semibold text-base">
                                Đơn #{delivery.order.orderId}
                              </Text>
                              <Text className="text-xs text-muted-foreground mt-1">
                                {new Date(delivery.assignedAt).toLocaleString('vi-VN')}
                              </Text>
                            </View>
                            <Badge variant={STATUS_COLORS[delivery.deliveryStatus]}>
                              <Text>{STATUS_LABELS[delivery.deliveryStatus]}</Text>
                            </Badge>
                          </View>

                          {/* Restaurant Info */}
                          <View className="flex-row items-start">
                            <MapPin size={16} className="text-muted-foreground mr-2 mt-0.5" />
                            <View className="flex-1">
                              <Text className="text-sm font-medium">
                                {delivery.order.restaurant?.name || 'Nhà hàng'}
                              </Text>
                              <Text className="text-xs text-muted-foreground mt-1">
                                {delivery.order.restaurant?.address || 'Địa chỉ không có'}
                              </Text>
                            </View>
                          </View>

                          {/* Delivery Address */}
                          <View className="flex-row items-start">
                            <Navigation size={16} className="text-primary mr-2 mt-0.5" />
                            <View className="flex-1">
                              <Text className="text-sm font-medium">Giao đến</Text>
                              <Text className="text-xs text-muted-foreground mt-1">
                                {delivery.order.deliveryAddress || 'Địa chỉ không có'}
                              </Text>
                            </View>
                          </View>

                          {/* Customer Phone */}
                          {delivery.order.deliveryPhone && (
                            <View className="flex-row items-center">
                              <Phone size={16} className="text-primary mr-2" />
                              <Text className="text-sm text-primary">
                                {delivery.order.deliveryPhone}
                              </Text>
                            </View>
                          )}

                          {/* Delivery Fee */}
                          <View className="flex-row items-center justify-between pt-2">
                            <View className="flex-row items-center">
                              <Clock size={14} className="text-muted-foreground mr-1" />
                              <Text className="text-xs text-muted-foreground">
                                {delivery.estimatedDeliveryTime ? 
                                  `${delivery.estimatedDeliveryTime} phút` : 
                                  'Chưa ước tính'
                                }
                              </Text>
                            </View>
                            <Text className="font-semibold text-primary">
                              +{(delivery.order.deliveryFee || 0).toLocaleString('vi-VN')}₫
                            </Text>
                          </View>

                          {/* Action Button */}
                          <Button
                            variant={delivery.deliveryStatus === 'ASSIGNED' ? 'default' : 'outline'}
                            size="sm"
                            className="w-full"
                          >
                            <Text>
                              {delivery.deliveryStatus === 'ASSIGNED' && 'Bắt đầu lấy hàng'}
                              {delivery.deliveryStatus === 'PICKED_UP' && 'Đang giao hàng'}
                              {delivery.deliveryStatus === 'ON_THE_WAY' && 'Hoàn tất giao hàng'}
                            </Text>
                          </Button>
                        </View>
                      </Pressable>
                      {index < activeDeliveries.length - 1 && <Separator className="my-4" />}
                    </React.Fragment>
                  ))}
                </View>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Thao tác nhanh</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onPress={() => router.push('/(deliver)/map' as any)}
              >
                <MapIcon size={18} className="mr-2" />
                <Text>Xem bản đồ</Text>
              </Button>

              <Button 
                variant="outline" 
                className="w-full justify-start"
                onPress={() => router.push('/(customer)/orders' as any)}
              >
                <Package size={18} className="mr-2" />
                <Text>Lịch sử giao hàng</Text>
              </Button>
            </CardContent>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
