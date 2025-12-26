import React from 'react';
import { View, ScrollView, ActivityIndicator, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, 
  Clock, 
  MapPin, 
  Phone, 
  Package,
  DollarSign,
  FileText,
  RefreshCcw,
  AlertCircle
} from 'lucide-react-native';
import { useGetOrderByIdQuery } from '@/state/api';
import { Order, OrderItem } from '@/constants/interfaces';
import { useTracking } from '@/hooks/use-tracking';

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  PREPARING: 'Đang chuẩn bị',
  READY: 'Sẵn sàng',
  DELIVERING: 'Đang giao',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
};

const ORDER_TYPE_LABELS: Record<string, string> = {
  DINE_IN: 'Tại nhà hàng',
  TAKEOUT: 'Mang đi',
  DELIVERY: 'Giao hàng',
};

export default function OrderDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: order, isLoading, error, refetch } = useGetOrderByIdQuery(id);
  const { setTrackingTarget } = useTracking();

  React.useEffect(() => {
    if (!order) return;

    const orderTypeValue = typeof order.orderType === 'string'
      ? order.orderType.toLowerCase()
      : '';

    if (orderTypeValue !== 'delivery') return;

    const orderId = (order as any)?.id ?? (order as any)?.orderId ?? null;
    if (!orderId) return;

    const deliveryId =
      (order as any)?.delivery?.id ??
      (order as any)?.deliveryId ??
      null;

    setTrackingTarget({ orderId, deliveryId });
  }, [order, setTrackingTarget]);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
          <Text className="mt-4 text-muted-foreground">Đang tải chi tiết đơn hàng...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !order) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center p-6">
          <AlertCircle size={64} className="text-destructive mb-4" />
          <Text className="text-destructive text-center mb-4">
            Không thể tải chi tiết đơn hàng
          </Text>
          <Button onPress={() => refetch()}>
            <RefreshCcw size={16} className="mr-2" />
            <Text>Thử lại</Text>
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  const formattedDate = new Date(order.createdAt).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row items-center p-4 border-b border-border">
        <Pressable onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} />
        </Pressable>
        <View className="flex-1">
          <Text className="text-xl font-bold">Chi tiết đơn hàng</Text>
          <Text className="text-sm text-muted-foreground">
            #{order.orderId.slice(-8).toUpperCase()}
          </Text>
        </View>
        <Button variant="ghost" size="sm" onPress={() => refetch()}>
          <RefreshCcw size={18} />
        </Button>
      </View>

      <ScrollView className="flex-1 p-6">
        {/* Status Card */}
        <Card className="mb-4">
          <CardHeader>
            <View className="flex-row items-center justify-between">
              <View>
                <CardTitle>Trạng thái đơn hàng</CardTitle>
                <CardDescription className="mt-1">
                  <Clock size={14} className="mr-1" />
                  {formattedDate}
                </CardDescription>
              </View>
              <Badge variant={order.status === 'CANCELLED' ? 'destructive' : 'default'}>
                <Text>{STATUS_LABELS[order.status]}</Text>
              </Badge>
            </View>
          </CardHeader>
        </Card>

        {/* Order Info */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="flex-row items-center">
              <Package size={18} className="mr-2" />
              Thông tin đơn hàng
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <View className="flex-row justify-between">
              <Text className="text-muted-foreground">Loại đơn hàng</Text>
              <Text className="font-medium">{ORDER_TYPE_LABELS[order.orderType]}</Text>
            </View>

            {order.orderType === 'DELIVERY' && (
              <>
                <Separator />
                <View className="space-y-2">
                  <View className="flex-row items-start">
                    <MapPin size={16} className="text-muted-foreground mr-2 mt-1" />
                    <View className="flex-1">
                      <Text className="text-sm font-medium mb-1">Địa chỉ giao hàng</Text>
                      <Text className="text-sm text-muted-foreground">
                        {order.deliveryAddress}
                      </Text>
                    </View>
                  </View>
                  
                  {order.deliveryPhone && (
                    <View className="flex-row items-center">
                      <Phone size={16} className="text-muted-foreground mr-2" />
                      <Text className="text-sm text-muted-foreground">
                        {order.deliveryPhone}
                      </Text>
                    </View>
                  )}
                </View>
              </>
            )}

            {order.specialInstructions && (
              <>
                <Separator />
                <View>
                  <View className="flex-row items-center mb-2">
                    <FileText size={16} className="text-muted-foreground mr-2" />
                    <Text className="font-medium">Ghi chú</Text>
                  </View>
                  <Text className="text-sm text-muted-foreground">
                    {order.specialInstructions}
                  </Text>
                </View>
              </>
            )}
          </CardContent>
        </Card>

        {/* Order Items */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle>Món ăn đã đặt</CardTitle>
            <CardDescription>
              {order.items?.length || 0} món
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {order.items?.map((item: OrderItem, index: number) => (
              <React.Fragment key={item.orderItemId}>
                {index > 0 && <Separator />}
                <View className="flex-row justify-between items-start">
                  <View className="flex-1 mr-4">
                    <Text className="font-medium mb-1">
                      {item.menuItem?.name || 'Món ăn'}
                    </Text>
                    <Text className="text-sm text-muted-foreground">
                      Số lượng: {item.quantity}
                    </Text>
                    {item.specialInstructions && (
                      <Text className="text-xs text-muted-foreground italic mt-1">
                        Ghi chú: {item.specialInstructions}
                      </Text>
                    )}
                  </View>
                  <View className="items-end">
                    <Text className="text-sm text-muted-foreground mb-1">
                      {item.unitPrice.toLocaleString('vi-VN')}đ x {item.quantity}
                    </Text>
                    <Text className="font-semibold">
                      {item.subtotal.toLocaleString('vi-VN')}đ
                    </Text>
                  </View>
                </View>
              </React.Fragment>
            ))}
          </CardContent>
        </Card>

        {/* Payment Summary */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex-row items-center">
              <DollarSign size={18} className="mr-2" />
              Thanh toán
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <View className="flex-row justify-between">
              <Text className="text-muted-foreground">Tạm tính</Text>
              <Text>{order.subtotal.toLocaleString('vi-VN')}đ</Text>
            </View>

            <View className="flex-row justify-between">
              <Text className="text-muted-foreground">Thuế</Text>
              <Text>{order.tax.toLocaleString('vi-VN')}đ</Text>
            </View>

            {order.deliveryFee > 0 && (
              <View className="flex-row justify-between">
                <Text className="text-muted-foreground">Phí giao hàng</Text>
                <Text>{order.deliveryFee.toLocaleString('vi-VN')}đ</Text>
              </View>
            )}

            {order.discount > 0 && (
              <View className="flex-row justify-between">
                <Text className="text-green-600">Giảm giá</Text>
                <Text className="text-green-600">
                  -{order.discount.toLocaleString('vi-VN')}đ
                </Text>
              </View>
            )}

            <Separator />

            <View className="flex-row justify-between items-center">
              <Text className="text-lg font-semibold">Tổng cộng</Text>
              <Text className="text-xl font-bold text-primary">
                {order.total.toLocaleString('vi-VN')}đ
              </Text>
            </View>

            {order.paymentMethod && (
              <>
                <Separator />
                <View className="flex-row justify-between">
                  <Text className="text-muted-foreground">Phương thức</Text>
                  <Text className="font-medium">{order.paymentMethod}</Text>
                </View>
              </>
            )}

            {order.paymentStatus && (
              <View className="flex-row justify-between">
                <Text className="text-muted-foreground">Trạng thái thanh toán</Text>
                <Badge variant={order.paymentStatus === 'PAID' ? 'default' : 'secondary'}>
                  <Text className="text-xs">
                    {order.paymentStatus === 'PAID' ? 'Đã thanh toán' : 
                     order.paymentStatus === 'PENDING' ? 'Chờ thanh toán' : 
                     'Đã hoàn tiền'}
                  </Text>
                </Badge>
              </View>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        {order.status !== 'CANCELLED' && order.status !== 'COMPLETED' && (
          <View className="space-y-3 pb-6">
            {order.status === 'PENDING' && (
              <Button variant="destructive" className="w-full">
                <Text>Hủy đơn hàng</Text>
              </Button>
            )}
            
            <Button variant="outline" className="w-full">
              <Phone size={16} className="mr-2" />
              <Text>Liên hệ hỗ trợ</Text>
            </Button>
          </View>
        )}

        {order.status === 'COMPLETED' && (
          <View className="pb-6">
            <Button className="w-full">
              <Text>Đặt lại đơn hàng</Text>
            </Button>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
