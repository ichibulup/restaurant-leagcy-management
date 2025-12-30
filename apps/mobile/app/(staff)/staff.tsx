import React, { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, RefreshCcw, XCircle } from 'lucide-react-native';
import { Blank, Indicator } from '@/components/layout/indicator';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import { useGetReservationsQuery, useUpdateReservationMutation } from '@/state/api';
import {
  getArrayData,
  getRecordValue,
  getReservationDate,
  getReservationId,
  getReservationPartySize,
  getReservationStatusValue,
  getReservationTableNumber,
} from '@/lib/utils/formatters';
import { Reservation, ReservationStatus } from '@/constants/interfaces';
import {
  getReservationStatusLabelStaff,
  getReservationStatusVariant,
  normalizeReservationStatus,
} from '@/lib/utils/renderers';

type ReservationRecord = Partial<Reservation> & Record<string, unknown>;

type FilterKey = 'all' | 'pending' | 'confirmed' | 'seated';

export default function StaffScreen() {
  const { data, isLoading, error, refetch } = useGetReservationsQuery();
  const [updateReservation] = useUpdateReservationMutation();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<FilterKey>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const alertDialog = useAlertDialog();

  const reservations = useMemo(
    () => getArrayData<ReservationRecord>(data),
    [data]
  );

  const filteredReservations = useMemo(() => {
    if (filter === 'all') return reservations;
    return reservations.filter((reservation) => {
      const status = normalizeReservationStatus(getReservationStatusValue(reservation));
      if (!status) return false;
      if (filter === 'pending') return status === ReservationStatus.pending;
      if (filter === 'confirmed') return status === ReservationStatus.confirmed;
      if (filter === 'seated') return status === ReservationStatus.seated;
      return true;
    });
  }, [filter, reservations]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const updateStatus = async (id: string, status: ReservationStatus) => {
    if (!id) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: 'Không tìm thấy mã đặt bàn để cập nhật',
      });
      return;
    }
    try {
      setUpdatingId(id);
      await updateReservation({ id, status }).unwrap();
      refetch();
    } catch (err: any) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: err?.data?.message || 'Không thể cập nhật đặt bàn',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const confirmUpdate = (id: string, status: ReservationStatus, message: string) => {
    alertDialog.showAlert({
      title: 'Xác nhận',
      description: message,
      actions: [
        { label: 'Hủy', isCancel: true },
        { label: 'Đồng ý', onPress: () => updateStatus(id, status) },
      ],
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <Indicator text="Đang tải đơn đặt bàn..." />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-destructive text-center mb-4">
            Không thể tải đơn đặt bàn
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
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        className="flex-1"
      >
        <View className="p-6 pb-4">
          <Text className="text-3xl font-bold">Quản lý đặt bàn</Text>
          <Text className="text-muted-foreground">
            Duyệt, từ chối hoặc check-in khách hàng.
          </Text>
        </View>

        <View className="px-6 pb-4">
          <View className="flex-row gap-2">
            <Button
              variant={filter === 'all' ? 'default' : 'outline'}
              size="sm"
              onPress={() => setFilter('all')}
              className="flex-1"
            >
              <Text>Tất cả</Text>
            </Button>
            <Button
              variant={filter === 'pending' ? 'default' : 'outline'}
              size="sm"
              onPress={() => setFilter('pending')}
              className="flex-1"
            >
              <Text>Chờ duyệt</Text>
            </Button>
            <Button
              variant={filter === 'confirmed' ? 'default' : 'outline'}
              size="sm"
              onPress={() => setFilter('confirmed')}
              className="flex-1"
            >
              <Text>Đã duyệt</Text>
            </Button>
            <Button
              variant={filter === 'seated' ? 'default' : 'outline'}
              size="sm"
              onPress={() => setFilter('seated')}
              className="flex-1"
            >
              <Text>Đang ngồi</Text>
            </Button>
          </View>
        </View>

        <View className="px-6 pb-6">
          {filteredReservations.length === 0 ? (
            <View className="py-8">
              <Blank
                icon={CheckCircle}
                title="Chưa có đơn đặt bàn"
                description="Danh sách đặt bàn trống theo bộ lọc hiện tại."
                className="py-6"
              />
            </View>
          ) : (
            filteredReservations.map((reservation) => {
              const reservationId = getReservationId(reservation);
              const statusKey = normalizeReservationStatus(
                getReservationStatusValue(reservation)
              );
              const reservationDateValue = getReservationDate(reservation);
              const reservationDate = reservationDateValue
                ? new Date(reservationDateValue as string | Date)
                : null;
              const dateLabel = reservationDate
                ? reservationDate.toLocaleDateString('vi-VN', {
                    weekday: 'short',
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })
                : 'Không rõ ngày';
              const timeLabel = reservationDate
                ? reservationDate.toLocaleTimeString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : '--:--';
              const tableNumber = getReservationTableNumber(reservation);
              const customerName = getRecordValue(reservation, 'customerName', 'customer_name');
              const customerPhone = getRecordValue(reservation, 'customerPhone', 'customer_phone');
              const restaurantRecord =
                reservation?.restaurant && typeof reservation.restaurant === 'object'
                  ? (reservation.restaurant as Record<string, unknown>)
                  : null;
              const restaurantName = restaurantRecord
                ? getRecordValue(restaurantRecord, 'name')
                : null;

              const isPending = statusKey === ReservationStatus.pending;
              const isConfirmed = statusKey === ReservationStatus.confirmed;
              const isSeated = statusKey === ReservationStatus.seated;
              const isUpdating = updatingId === reservationId;

              return (
                <Card key={reservationId || `${dateLabel}-${timeLabel}`} className="mb-4">
                  <CardHeader>
                    <View className="flex-row items-center justify-between">
                      <View className="flex-1">
                        <CardTitle className="text-base">
                          <Text>{restaurantName || 'Nhà hàng'}</Text>
                        </CardTitle>
                        <CardDescription className="mt-1">
                          {reservationId ? `#${reservationId.slice(-8).toUpperCase()}` : '#---'}
                        </CardDescription>
                      </View>
                      <Badge variant={getReservationStatusVariant(statusKey)}>
                        <Text className="text-xs">
                          {getReservationStatusLabelStaff(statusKey)}
                        </Text>
                      </Badge>
                    </View>
                  </CardHeader>
                  <CardContent className="gap-3">
                    <View className="flex-row items-center justify-between">
                      <Text className="text-sm text-muted-foreground">
                        {dateLabel}
                      </Text>
                      <Text className="text-sm text-muted-foreground">{timeLabel}</Text>
                    </View>
                    <View className="flex-row items-center justify-between">
                      <Text className="text-sm text-muted-foreground">
                        {getReservationPartySize(reservation)} người
                      </Text>
                      <Text className="text-sm text-muted-foreground">
                        Bàn {tableNumber || 'TBD'}
                      </Text>
                    </View>
                    {(customerName || customerPhone) && (
                      <View className="gap-1">
                        {customerName && (
                          <Text className="text-sm">{String(customerName)}</Text>
                        )}
                        {customerPhone && (
                          <Text className="text-sm text-muted-foreground">
                            {String(customerPhone)}
                          </Text>
                        )}
                      </View>
                    )}
                    {(isPending || isConfirmed) && <Separator />}
                    {isPending && (
                      <View className="flex-row gap-2">
                        <Button
                          className="flex-1"
                          onPress={() =>
                            confirmUpdate(
                              reservationId,
                              ReservationStatus.confirmed,
                              'Xác nhận đơn đặt bàn này?'
                            )
                          }
                          disabled={isUpdating}
                        >
                          <Text>Xác nhận</Text>
                        </Button>
                        <Button
                          variant="outline"
                          className="flex-1"
                          onPress={() =>
                            confirmUpdate(
                              reservationId,
                              ReservationStatus.cancelled,
                              'Từ chối đơn đặt bàn này?'
                            )
                          }
                          disabled={isUpdating}
                        >
                          <XCircle size={16} className="mr-2" />
                          <Text>Từ chối</Text>
                        </Button>
                      </View>
                    )}
                    {isConfirmed && (
                      <Button
                        className="w-full"
                        onPress={() =>
                          confirmUpdate(
                            reservationId,
                            ReservationStatus.seated,
                            'Xác nhận khách đã check-in và đang ngồi?'
                          )
                        }
                        disabled={isUpdating}
                      >
                        <Text>Check-in khách</Text>
                      </Button>
                    )}
                    {isSeated && (
                      <Button variant="outline" className="w-full" disabled>
                        <Text>Đang ngồi</Text>
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
