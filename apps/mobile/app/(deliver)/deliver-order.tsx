import React, { useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { HeaderDrawer } from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Map, Package, RefreshCcw, Truck } from 'lucide-react-native';
import {
  useGetDeliveriesQuery,
  useGetDeliveryStaffQuery,
  useUpdateDeliveryMutation,
} from '@/state/api';
import { useUser } from '@/hooks/use-user';
import { useTracking } from '@/hooks/use-tracking';
import { Address, Delivery, DeliveryStatus, Order } from 'lib/interfaces';
import { getArrayData } from '@/lib/utils/formatters';
import { Blank, Indicator } from '@/components/layout/indicator';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import {
  getDeliveryStatusPriority,
  normalizeDeliveryStatus,
} from '@/lib/utils/renderers';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/element/tabs';
import { DeliveryOrderCard } from '@/components/element/order';

type DeliveryRecord = Partial<Delivery> & {
  order?: Partial<Order> & { address?: Address | null } | null;
  restaurant?: { name?: string | null; address?: string | null } | null;
};

type DeliveryTab = 'waiting' | 'delivering' | 'completed';

const ACTIVE_STATUSES = [
  DeliveryStatus.accepted,
  DeliveryStatus.pickedUp,
  DeliveryStatus.inTransit,
];

const COMPLETED_STATUSES = [
  DeliveryStatus.delivered,
  DeliveryStatus.failed,
  DeliveryStatus.cancelled,
];

export default function DeliverOrder() {
  const router = useRouter();
  const { user } = useUser();
  const userId = user?.id;
  const { setTrackingTarget } = useTracking();
  const [activeTab, setActiveTab] = useState<DeliveryTab>('waiting');
  const alertDialog = useAlertDialog();

  const { data: staffData } = useGetDeliveryStaffQuery(userId ? { userId } : undefined, {
    skip: !userId,
  });
  const staffList = useMemo(() => {
    const payload = staffData as { data?: any[] } | null;
    return Array.isArray(payload) ? payload : [];
  }, [staffData]);
  const staffId = staffList[0]?.id ?? null;

  const {
    data: availableData,
    isLoading: loadingAvailable,
    isFetching: fetchingAvailable,
    error: availableError,
    refetch: refetchAvailable,
  } = useGetDeliveriesQuery(
    { status: DeliveryStatus.assigned },
    { skip: !userId }
  );

  const {
    data: staffDeliveriesData,
    isLoading: loadingStaff,
    isFetching: fetchingStaff,
    error: staffError,
    refetch: refetchStaff,
  } = useGetDeliveriesQuery(
    staffId ? { deliveryStaffId: staffId } : undefined,
    { skip: !staffId }
  );

  const [updateDelivery, { isLoading: updating }] = useUpdateDeliveryMutation();

  const availableDeliveries = useMemo(() => {
    const list = getArrayData<DeliveryRecord>(availableData);
    return list.filter((delivery) => {
      const status = normalizeDeliveryStatus(delivery.status);
      if (status !== DeliveryStatus.assigned) return false;
      if (!delivery.deliveryStaffId) return true;
      return delivery.deliveryStaffId === staffId;
    });
  }, [availableData, staffId]);

  const staffDeliveries = useMemo(
    () => getArrayData<DeliveryRecord>(staffDeliveriesData),
    [staffDeliveriesData]
  );

  const deliveringDeliveries = useMemo(() => {
    return staffDeliveries
      .filter((delivery) => {
        const status = normalizeDeliveryStatus(delivery.status);
        return status ? ACTIVE_STATUSES.includes(status) : false;
      })
      .sort((a, b) => {
        const aStatus = normalizeDeliveryStatus(a.status) ?? DeliveryStatus.assigned;
        const bStatus = normalizeDeliveryStatus(b.status) ?? DeliveryStatus.assigned;
        return getDeliveryStatusPriority(aStatus) - getDeliveryStatusPriority(bStatus);
      });
  }, [staffDeliveries]);

  const completedDeliveries = useMemo(() => {
    return staffDeliveries.filter((delivery) => {
      const status = normalizeDeliveryStatus(delivery.status);
      return status ? COMPLETED_STATUSES.includes(status) : false;
    });
  }, [staffDeliveries]);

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
      setTrackingTarget({ deliveryId });
      alertDialog.showAlert({
        title: 'Thành công',
        description: 'Bạn đã nhận đơn hàng.',
      });
      await refetchAvailable();
      await refetchStaff();
    } catch (err: any) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: err?.data?.message || 'Không thể nhận đơn hàng.',
      });
    }
  };

  const renderError = (message: string, onRetry?: () => void) => (
    <View className="flex-1 items-center justify-center gap-3 p-6">
      <Text className="text-center text-muted-foreground">{message}</Text>
      {onRetry ? (
        <Button onPress={onRetry}>
          <RefreshCcw size={16} className="mr-2" />
          <Text>Thử lại</Text>
        </Button>
      ) : null}
    </View>
  );

  return (
    <>
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
      <HeaderDrawer icon={Map} action={() => {}} title="Đơn hàng" />
      <View className="flex-1 bg-background">
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as DeliveryTab)}
          className="flex-1 gap-0"
        >
          <View className="border-b border-border bg-background p-4">
            <TabsList className="flex-row gap-2">
              <TabsTrigger value="waiting" className="h-full flex-1 items-center justify-center">
                <Text numberOfLines={1} className="text-center text-sm font-medium">
                  Nhận đơn
                </Text>
              </TabsTrigger>
              <TabsTrigger value="delivering" className="h-full flex-1 items-center justify-center">
                <Text numberOfLines={1} className="text-center text-sm font-medium">
                  Đang giao
                </Text>
              </TabsTrigger>
              <TabsTrigger value="completed" className="h-full flex-1 items-center justify-center">
                <Text numberOfLines={1} className="text-center text-sm font-medium">
                  Hoàn thành
                </Text>
              </TabsTrigger>
            </TabsList>
          </View>

          <TabsContent value="waiting" className="flex-1">
            {loadingAvailable ? (
              <Indicator text="Đang tải đơn giao..." />
            ) : availableError ? (
              renderError('Không thể tải danh sách đơn giao.', () => refetchAvailable())
            ) : (
              <ScrollView
                className="flex-1"
                refreshControl={
                  <RefreshControl
                    refreshing={fetchingAvailable}
                    onRefresh={() => {
                      if (userId) {
                        refetchAvailable();
                      }
                    }}
                  />
                }
              >
                <View className="p-4">
                  {availableDeliveries.length === 0 ? (
                    <Blank
                      icon={Package}
                      title="Chưa có đơn cần nhận"
                      description="Các đơn mới sẽ hiển thị tại đây."
                      className="py-12"
                    />
                  ) : (
                    availableDeliveries.map((delivery, index) => {
                      const actionDisabled = updating || !delivery.id;
                      return (
                        <React.Fragment key={delivery.id ?? `waiting-${index}`}>
                          <DeliveryOrderCard
                            delivery={delivery}
                            status={normalizeDeliveryStatus(delivery.status)}
                            actionLabel="Nhận đơn"
                            onAction={() => {
                              if (!delivery.id) return;
                              handleAccept(delivery.id);
                            }}
                            actionDisabled={actionDisabled}
                          />
                        </React.Fragment>
                      );
                    })
                  )}
                </View>
              </ScrollView>
            )}
          </TabsContent>

          <TabsContent value="delivering" className="flex-1">
            {!staffId ? (
              <Blank
                icon={Truck}
                title="Chưa có thông tin tài xế"
                description="Vui lòng đăng nhập lại để đồng bộ tài khoản giao hàng."
                className="py-12"
              />
            ) : loadingStaff ? (
              <Indicator text="Đang tải đơn giao..." />
            ) : staffError ? (
              renderError('Không thể tải danh sách đơn giao.', () => refetchStaff())
            ) : (
              <ScrollView
                className="flex-1"
                refreshControl={
                  <RefreshControl
                    refreshing={fetchingStaff}
                    onRefresh={() => refetchStaff()}
                  />
                }
              >
                <View className="p-4">
                  {deliveringDeliveries.length === 0 ? (
                    <Blank
                      icon={Truck}
                      title="Chưa có đơn đang giao"
                      description="Nhận đơn mới để bắt đầu giao hàng."
                      className="py-12"
                    />
                  ) : (
                    deliveringDeliveries.map((delivery, index) => {
                      const orderId = delivery.order?.id ?? delivery.orderId ?? null;
                      return (
                        <React.Fragment key={delivery.id ?? `delivering-${index}`}>
                          <DeliveryOrderCard
                            delivery={delivery}
                            status={normalizeDeliveryStatus(delivery.status)}
                            onPress={
                              orderId
                                ? () => {
                                    router.push(`/(protected)/order/${orderId}` as any);
                                  }
                                : undefined
                            }
                          />
                        </React.Fragment>
                      );
                    })
                  )}
                </View>
              </ScrollView>
            )}
          </TabsContent>

          <TabsContent value="completed" className="flex-1">
            {!staffId ? (
              <Blank
                icon={Package}
                title="Chưa có thông tin tài xế"
                description="Vui lòng đăng nhập lại để đồng bộ tài khoản giao hàng."
                className="py-12"
              />
            ) : loadingStaff ? (
              <Indicator text="Đang tải đơn giao..." />
            ) : staffError ? (
              renderError('Không thể tải danh sách đơn giao.', () => refetchStaff())
            ) : (
              <ScrollView
                className="flex-1"
                refreshControl={
                  <RefreshControl
                    refreshing={fetchingStaff}
                    onRefresh={() => refetchStaff()}
                  />
                }
              >
                <View className="p-4">
                  {completedDeliveries.length === 0 ? (
                    <Blank
                      icon={Package}
                      title="Chưa có đơn hoàn thành"
                      description="Các đơn đã giao sẽ hiển thị tại đây."
                      className="py-12"
                    />
                  ) : (
                    completedDeliveries.map((delivery, index) => {
                      const orderId = delivery.order?.id ?? delivery.orderId ?? null;
                      return (
                        <React.Fragment key={delivery.id ?? `completed-${index}`}>
                          <DeliveryOrderCard
                            delivery={delivery}
                            status={normalizeDeliveryStatus(delivery.status)}
                            onPress={
                              orderId
                                ? () => {
                                    router.push(`/(protected)/order/${orderId}` as any);
                                  }
                                : undefined
                            }
                          />
                        </React.Fragment>
                      );
                    })
                  )}
                </View>
              </ScrollView>
            )}
          </TabsContent>
        </Tabs>
      </View>
    </>
  );
}
