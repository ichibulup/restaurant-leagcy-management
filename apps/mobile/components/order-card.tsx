import React from 'react';
import { View, Pressable } from 'react-native';
import { Link } from 'expo-router';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Clock, MapPin, DollarSign, Package, ChevronRight } from 'lucide-react-native';
import type { Order } from '@/state/types';

interface OrderCardProps {
  order: Order;
  onPress?: () => void;
  showActions?: boolean;
}

const STATUS_COLORS: Record<string, 'default' | 'secondary' | 'destructive'> = {
  PENDING: 'secondary',
  CONFIRMED: 'default',
  PREPARING: 'default',
  READY: 'default',
  DELIVERING: 'default',
  COMPLETED: 'default',
  CANCELLED: 'destructive',
};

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

export function OrderCard({ order, onPress, showActions = true }: OrderCardProps) {
  const formattedDate = new Date(order.createdAt).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const formattedTotal = order.total.toLocaleString('vi-VN', {
    style: 'currency',
    currency: 'VND',
  });

  const itemCount = order.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;

  return (
    <Pressable onPress={onPress}>
      <Card className="mb-4">
        <CardHeader>
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <CardTitle className="text-base">Đơn hàng #{order.orderId.slice(-8).toUpperCase()}</CardTitle>
              <CardDescription className="mt-1 flex-row items-center">
                <Clock size={14} className="text-muted-foreground mr-1" />
                <Text className="text-sm text-muted-foreground">{formattedDate}</Text>
              </CardDescription>
            </View>
            <Badge variant={STATUS_COLORS[order.status] || 'default'}>
              <Text className="text-xs">{STATUS_LABELS[order.status]}</Text>
            </Badge>
          </View>
        </CardHeader>

        <CardContent>
          <View className="space-y-2">
            {/* Order Type */}
            <View className="flex-row items-center">
              <Package size={16} className="text-muted-foreground mr-2" />
              <Text className="text-sm text-muted-foreground flex-1">
                {ORDER_TYPE_LABELS[order.orderType]}
              </Text>
            </View>

            {/* Delivery Address */}
            {order.orderType === 'DELIVERY' && order.deliveryAddress && (
              <View className="flex-row items-start">
                <MapPin size={16} className="text-muted-foreground mr-2 mt-0.5" />
                <Text className="text-sm text-muted-foreground flex-1" numberOfLines={2}>
                  {order.deliveryAddress}
                </Text>
              </View>
            )}

            <Separator />

            {/* Items Summary */}
            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-muted-foreground">
                {itemCount} món
              </Text>
              <View className="flex-row items-center">
                <DollarSign size={16} className="text-primary mr-1" />
                <Text className="text-base font-semibold text-primary">
                  {formattedTotal}
                </Text>
              </View>
            </View>

            {/* Special Instructions */}
            {order.specialInstructions && (
              <>
                <Separator />
                <Text className="text-sm text-muted-foreground italic" numberOfLines={2}>
                  {order.specialInstructions}
                </Text>
              </>
            )}
          </View>
        </CardContent>

        {showActions && (
          <CardFooter className="pt-0">
            <Link href={`/(customer)/orders/${order.orderId}` as any} asChild>
              <Button variant="outline" className="w-full flex-row items-center justify-center">
                <Text className="mr-2">Xem chi tiết</Text>
                <ChevronRight size={16} />
              </Button>
            </Link>
          </CardFooter>
        )}
      </Card>
    </Pressable>
  );
}
