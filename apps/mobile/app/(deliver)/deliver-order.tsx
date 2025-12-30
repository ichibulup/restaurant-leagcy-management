import React, { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HeaderDrawer } from '@/components/layout/header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { Map, MapPin, Package, RefreshCcw, Store } from 'lucide-react-native';
import { useGetDeliveriesQuery, useGetDeliveryStaffQuery, useUpdateDeliveryMutation } from '@/state/api';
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
  getOrderCode,
  getOrderId,
} from '@/lib/utils/formatters';
import { Blank, Indicator } from '@/components/layout/indicator';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import {
  getDeliveryStatusLabelStaff,
  getDeliveryStatusVariant,
  normalizeDeliveryStatus,
} from '@/lib/utils/renderers';

type DeliveryRecord = Partial<Delivery> & {
  order?: Partial<Order> & { address?: Address | null } | null;
  restaurant?: { name?: string | null; address?: string | null } | null;
};

export default function DeliverOrder() {
  const { user } = useUser();
  const userId = user?.id;
  const [refreshing, setRefreshing] = useState(false);
  const alertDialog = useAlertDialog();

  const { data: staffData } = useGetDeliveryStaffQuery(userId ? { userId } : undefined, {
    skip: !userId,
  });
  const { data: deliveriesData, isLoading, error, refetch } = useGetDeliveriesQuery(
    { status: DeliveryStatus.assigned },
    { skip: !userId }
  );
  const [updateDelivery, { isLoading: updating }] = useUpdateDeliveryMutation();

  const staffList = useMemo(() => {
    const payload = staffData as { data?: any[] } | null;
    return Array.isArray(payload?.data) ? payload?.data : [];
  }, [staffData]);
  const staffId = staffList[0]?.id ?? null;

  const deliveries = useMemo<DeliveryRecord[]>(() => {
    const payload = deliveriesData as { data?: DeliveryRecord[] } | null;
    const list = Array.isArray(payload?.data) ? payload?.data : [];
    return list.filter((delivery) => !delivery.deliveryStaffId || delivery.deliveryStaffId === staffId);
  }, [deliveriesData, staffId]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleAccept = async (deliveryId: string) => {
    if (!staffId) {
      alertDialog.showAlert({
        title: 'Thiếu thông tin',
        description: 'Không tìm thấy thông tin nhân viên giao hàng.',
      });
      return;
    }

    try {
      await updateDelivery({
        id: deliveryId,
        status: DeliveryStatus.accepted,
        deliveryStaffId: staffId,
      }).unwrap();
      alertDialog.showAlert({
        title: 'Thành công',
        description: 'Bạn đã nhận đơn hàng.',
      });
      await refetch();
    } catch (err: any) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: err?.data?.message || 'Không thể nhận đơn hàng.',
      });
    }
  };

  return (
    <>
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
      <HeaderDrawer position="right" icon={Map} action={() => {}} title="Nhận đơn giao" />
      <SafeAreaView className="flex-1 bg-background">
        {isLoading ? (
          <Indicator text="Đang tải đơn giao..." />
        ) : error ? (
          <View className="flex-1 items-center justify-center gap-3 p-6">
            <Text className="text-center text-muted-foreground">
              Không thể tải danh sách đơn giao.
            </Text>
            <Button onPress={() => refetch()}>
              <RefreshCcw size={16} className="mr-2" />
              <Text>Thử lại</Text>
            </Button>
          </View>
        ) : (
          <ScrollView
            className="flex-1"
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            <View className="p-4">
              {deliveries.length === 0 ? (
                <Blank
                  icon={Package}
                  title="Chưa có đơn cần nhận"
                  description="Các đơn mới sẽ hiển thị tại đây."
                  className="py-12"
                />
              ) : (
                deliveries.map((delivery, index) => {
                  const status = normalizeDeliveryStatus(delivery.status) ?? DeliveryStatus.assigned;
                  const order = delivery.order ?? null;
                  const orderCode = getOrderCode(order ?? {}) || getOrderId(order ?? {}) || delivery.orderId;
                  const address = formatAddress(order?.address ?? null);
                  const fee = formatCurrency({ value: coerceNumber(delivery.deliveryFee) });

                  return (
                    <Card key={delivery.id ?? `${orderCode}-${index}`} className="mb-4">
                      <CardHeader>
                        <View className="flex-row items-center justify-between">
                          <CardTitle>Đơn #{orderCode}</CardTitle>
                          <Badge variant={getDeliveryStatusVariant(status)}>
                          <Text className="text-xs">{getDeliveryStatusLabelStaff(status)}</Text>
                          </Badge>
                        </View>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <View className="flex-row items-start">
                          <Store size={16} className="mr-2 mt-0.5 text-muted-foreground" />
                          <View className="flex-1">
                            <Text className="text-sm font-medium">
                              {delivery.restaurant?.name || 'Nhà hàng'}
                            </Text>
                            <Text className="text-xs text-muted-foreground">
                              {delivery.restaurant?.address || 'Chưa có địa chỉ'}
                            </Text>
                          </View>
                        </View>
                        <View className="flex-row items-start">
                          <MapPin size={16} className="mr-2 mt-0.5 text-muted-foreground" />
                          <View className="flex-1">
                            <Text className="text-sm font-medium">Giao đến</Text>
                            <Text className="text-xs text-muted-foreground">
                              {address || 'Chưa có địa chỉ giao hàng'}
                            </Text>
                          </View>
                        </View>
                        <Separator />
                        <View className="flex-row items-center justify-between">
                          <Text className="text-sm text-muted-foreground">Phí giao hàng</Text>
                          <Text className="font-semibold text-primary">{fee}</Text>
                        </View>
                        <Button
                          onPress={() => delivery.id && handleAccept(delivery.id)}
                          disabled={updating || !delivery.id}
                        >
                          <Text>Nhận đơn</Text>
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </View>
          </ScrollView>
        )}
      </SafeAreaView>
    </>
  );
}
