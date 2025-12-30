import React from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Icon } from '@/components/ui/icon';
import { formatCurrency } from '@/lib/utils/formatters';
import { Clock } from 'lucide-react-native';

export function OrderCard({
  id,
  variant,
  label,
  date,
  value,
  count
}: {
  id: string;
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | null;
  label: string;
  date: string;
  value: number;
  count: number;
}) {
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
                <CardTitle className="text-base">
                  {id ? `Đơn hàng #${id.slice(-8).toUpperCase()}` : 'Đơn hàng'}
                </CardTitle>
                {/*<CardDescription className="mt-2 flex-row items-center text-center">*/}
                {/*  <Icon as={Clock} size={14} className="text-muted-foreground" />*/}
                {/*  <Text className="text-xs text-muted-foreground">{date}</Text>*/}
                {/*</CardDescription>*/}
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
