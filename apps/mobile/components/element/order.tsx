import React from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  coerceNumber,
  formatAddress,
  formatCurrency,
  getOrderCode,
  getOrderId, getUserName,
} from '@/lib/utils/formatters';
import { DeliveryStatus, type Address, type Order, type Delivery } from '@/constants/interfaces';
import {
  getDeliveryStatusLabel,
  getDeliveryStatusVariant,
  normalizeDeliveryStatus,
} from '@/lib/utils/renderers';
import { MapPin, Store } from 'lucide-react-native';
import { AvatarOrder } from '@/components/element/avatar';

interface OrderDeliveryProps {
  id: string;
  code: string;
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | null;
  label: string;
  date: string;
  value: number;
  count: number;
}

export function OrderDelivery({
  id,
  code,
  variant,
  label,
  date,
  value,
  count
}: OrderDeliveryProps) {
  const router = useRouter();

  return (
    <>
      <Pressable
        onPress={() => {
          if (!id) return;
          router.push(`/(protected)/order/${id}`);
        }}>
        <Card className="p-4">
          <CardHeader className="p-0">
            <View className="flex-row items-start justify-between">
              <View className="mr-3 flex-1">
                <CardTitle className="">
                  Đơn hàng
                </CardTitle>
                <CardDescription className="mt-1 flex-row items-center text-start text-professional-main">
                  #{code}
                  {/*{id ? `Đơn hàng #${id.slice(-8).toUpperCase()}` : 'Đơn hàng'}*/}
                  {/*<Icon as={Clock} size={14} className="text-muted-foreground" />*/}
                  {/*<Text className="text-xs text-muted-foreground">{date}</Text>*/}
                </CardDescription>
              </View>
              <Badge variant={variant} className="rounded-md">
                <Text className="text-xs">{label}</Text>
              </Badge>
            </View>
          </CardHeader>
          <CardContent className="flex-row items-end justify-between space-y-2 p-0">
            <View className="flex-col items-start text-muted-foreground">
              <Text className="text-sm">Giao hàng</Text>
              {count > 0 && <Text className="text-xs text-professional-main">{count} món</Text>}
            </View>
            <Text className="text-base font-semibold text-primary">
              {formatCurrency({ value })}
            </Text>
          </CardContent>
        </Card>
      </Pressable>
      {/*<Pressable*/}
      {/*  key={orderId || `delivery-${index}`}*/}
      {/*  onPress={() => {*/}
      {/*    if (!orderId) return;*/}
      {/*    router.push(`/(protected)/order/${orderId}` as any);*/}
      {/*  }}>*/}
      {/*  <Card className="mb-4">*/}
      {/*    <CardHeader>*/}
      {/*      <View className="flex-row items-start justify-between">*/}
      {/*        <View className="mr-3 flex-1">*/}
      {/*          <CardTitle className="text-base">*/}
      {/*            {orderId*/}
      {/*              ? `Đơn hàng #${orderId.slice(-8).toUpperCase()}`*/}
      {/*              : 'Đơn hàng'}*/}
      {/*          </CardTitle>*/}
      {/*          <CardDescription className="mt-1 flex-row items-center">*/}
      {/*            <Clock size={14} className="mr-1 text-muted-foreground" />*/}
      {/*            <Text className="text-sm text-muted-foreground">*/}
      {/*              {formattedDate}*/}
      {/*            </Text>*/}
      {/*          </CardDescription>*/}
      {/*        </View>*/}
      {/*        <Badge variant={statusVariant}>*/}
      {/*          <Text className="text-xs">{statusLabel}</Text>*/}
      {/*        </Badge>*/}
      {/*      </View>*/}
      {/*    </CardHeader>*/}
      {/*    <CardContent className="space-y-2">*/}
      {/*      <View className="flex-row items-center justify-between">*/}
      {/*        <Text className="text-sm text-muted-foreground">Giao hàng</Text>*/}
      {/*        <Text className="text-base font-semibold text-primary">*/}
      {/*          {formatCurrency({ value: totalValue })}*/}
      {/*        </Text>*/}
      {/*      </View>*/}
      {/*      {itemCount > 0 && (*/}
      {/*        <Text className="text-xs text-muted-foreground">{itemCount} món</Text>*/}
      {/*      )}*/}
      {/*    </CardContent>*/}
      {/*  </Card>*/}
      {/*</Pressable>*/}
    </>
  );
}

type DeliveryCardData = Partial<Delivery> & {
  order?: Partial<Order> & { address?: Address | null } | null;
  restaurant?: { name?: string | null; address?: string | null } | null;
};

interface DeliveryOrderCardProps {
  delivery: DeliveryCardData;
  status?: DeliveryStatus | null;
  onPress?: () => void;
  actionLabel?: string;
  onAction?: () => void;
  actionDisabled?: boolean;
}

export function DeliveryOrderCard({
  delivery,
  status,
  onPress,
  actionLabel,
  onAction,
  actionDisabled,
}: DeliveryOrderCardProps) {
  const resolvedStatus =
    status ?? normalizeDeliveryStatus(delivery.status) ?? DeliveryStatus.assigned;
  const order = delivery.order ?? null;
  const orderCode = getOrderCode(order ?? {}) || getOrderId(order ?? {}) || delivery.orderId;
  const displayCode = orderCode ? String(orderCode) : '---';
  const restaurantName = delivery.restaurant?.name || 'Nhà hàng';
  const restaurantAddress = delivery.restaurant?.address || 'Chưa có địa chỉ';
  const address = formatAddress(order?.address ?? null) || 'Chưa có địa chỉ giao hàng';
  const feeValue = coerceNumber(delivery.deliveryFee);

  const content = (
    <Card className="mb-4 gap-4 p-0">
      <CardHeader className="p-4 pb-0">
        <View className="flex-row items-start justify-between">
          <View className="mr-3 flex-1">
            <CardTitle className="text-base">Đơn hàng</CardTitle>
            <CardDescription className="mt-1 text-xs text-professional-main">
              #{displayCode}
            </CardDescription>
          </View>
          <Badge variant={getDeliveryStatusVariant(resolvedStatus)} className="rounded-md">
            <Text className="text-xs">{getDeliveryStatusLabel(resolvedStatus)}</Text>
          </Badge>
        </View>
      </CardHeader>
      <CardContent className="gap-2 px-4 pb-0">
        <View className="flex-row justify-between">
          <Text className="text-sm text-muted-foreground">Nhà hàng</Text>
          <Text className="text-sm font-medium">{restaurantName}</Text>
        </View>
        <View className="flex-row justify-between">
          <Text className="text-sm text-muted-foreground">Từ</Text>
          <Text className="text-sm font-medium">{restaurantAddress}</Text>
        </View>
        <View className="flex-row justify-between">
          <Text className="text-sm text-muted-foreground">Giao đến</Text>
          <Text className="text-sm font-medium">{address}</Text>
        </View>
        <View className="flex-row justify-between">
          <Text className="text-sm text-muted-foreground">Loại đơn hàng</Text>
          <Text className="text-sm font-medium">{'X'}</Text>
        </View>
        <View className="flex-row justify-between">
          <Text className="text-sm text-muted-foreground">Nhà hàng</Text>
          <Text className="text-sm font-medium">{restaurantName}</Text>
        </View>
      </CardContent>
      <CardFooter className="justify-between border-t border-border p-4">
        <View>
          <Text className="text-xs text-muted-foreground" numberOfLines={1}>
            Phí giao hàng
          </Text>
          <Text className="text-base font-semibold text-primary" numberOfLines={1}>
            {formatCurrency({ value: feeValue })}
          </Text>
        </View>
        {actionLabel && onAction ? (
          <Button onPress={onAction} disabled={actionDisabled}>
            <Text>{actionLabel}</Text>
          </Button>
        ) : null}
      </CardFooter>
    </Card>
  );

  if (onPress) {
    return <Pressable onPress={onPress}>{content}</Pressable>;
  }

  return content;
}
