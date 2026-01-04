import React, { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  RefreshCcw,
  XCircle,
} from 'lucide-react-native';
import {
  useCancelReservationMutation,
  useGetMyReservationsQuery,
  useUpdateReservationStatusMutation,
} from '@/state/api';
import { Blank, Indicator } from '@/components/layout/indicator';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import { ReservationCard } from '@/components/element/order';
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
  getReservationStatusLabelCustomer,
  getReservationStatusVariant,
  normalizeReservationStatus,
} from '@/lib/utils/renderers';
import { useUser } from '@/hooks/use-user';
import { HeaderDrawer } from '@/components/layout/header';

type ReservationRecord = Partial<Reservation> & Record<string, unknown>;

export default function CustomerReservationsScreen() {
  const router = useRouter();
  const { user } = useUser();
  const { data: reservations = [], isLoading, error, refetch } = useGetMyReservationsQuery({
    customerId: user?.id
  }, { skip: !user?.id });
  const reservationRecords = useMemo(
    () => getArrayData<ReservationRecord>(reservations),
    [reservations]
  );
  const [refreshing, setRefreshing] = useState(false);
  const alertDialog = useAlertDialog();
  const [updateReservationStatus, { isLoading: checkingIn }] =
    useUpdateReservationStatusMutation();
  const [cancelReservation, { isLoading: cancelling }] = useCancelReservationMutation();

  const activeReservation = useMemo(() => {
    const active = reservationRecords.filter((reservation) => {
      const status = normalizeReservationStatus(getReservationStatusValue(reservation));
      if (!status) return false;
      return (
        status !== ReservationStatus.cancelled &&
        status !== ReservationStatus.completed &&
        status !== ReservationStatus.noShow
      );
    });

    if (active.length === 0) return null;

    const now = Date.now();
    const getTime = (reservation: ReservationRecord) => {
      const dateValue = getReservationDate(reservation);
      const date = dateValue ? new Date(dateValue as string | Date) : null;
      return date ? date.getTime() : 0;
    };

    const upcoming = active
      .filter((reservation) => getTime(reservation) >= now)
      .sort((a, b) => getTime(a) - getTime(b));

    if (upcoming.length > 0) return upcoming[0];

    return [...active].sort((a, b) => getTime(b) - getTime(a))[0] ?? null;
  }, [reservationRecords]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleCheckIn = (reservationId: string) => {
    alertDialog.showAlert({
      title: 'Check-in',
      description: 'Xác nhận bạn đã đến nhà hàng?',
      actions: [
        { label: 'Hủy', isCancel: true },
        {
          label: 'Check-in',
          onPress: async () => {
            try {
              await updateReservationStatus({
                id: reservationId,
                status: ReservationStatus.seated,
              }).unwrap();
              refetch();
            } catch (err: any) {
              alertDialog.showAlert({
                title: 'Lỗi',
                description: err?.data?.message || 'Không thể check-in.',
              });
            }
          },
        },
      ],
    });
  };

  const handleCancel = (reservationId: string) => {
    alertDialog.showAlert({
      title: 'Hủy đặt bàn',
      description: 'Bạn có chắc chắn muốn hủy đặt bàn này?',
      actions: [
        { label: 'Không', isCancel: true },
        {
          label: 'Hủy đặt bàn',
          variant: 'destructive',
          onPress: async () => {
            try {
              await cancelReservation(reservationId).unwrap();
              refetch();
            } catch (err: any) {
              alertDialog.showAlert({
                title: 'Lỗi',
                description: err?.data?.message || 'Không thể hủy đặt bàn.',
              });
            }
          },
        },
      ],
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <Indicator text="Đang tải đặt bàn..." />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center p-6">
          <AlertCircle size={64} className="mb-4 text-destructive" />
          <Text className="mb-4 text-center text-destructive">Không thể tải đặt bàn</Text>
          <Button onPress={() => refetch()}>
            <RefreshCcw size={16} className="mr-2" />
            <Text>Thử lại</Text>
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  const reservationStatus = activeReservation
    ? normalizeReservationStatus(getReservationStatusValue(activeReservation))
    : null;
  const reservationId = activeReservation ? getReservationId(activeReservation) : null;
  const reservationDateValue = activeReservation ? getReservationDate(activeReservation) : null;
  const reservationDate = reservationDateValue
    ? new Date(reservationDateValue as string | Date)
    : null;
  const dateLabel = reservationDate
    ? reservationDate.toLocaleDateString('vi-VN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Không rõ ngày';
  const timeLabel = reservationDate
    ? reservationDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    : '--:--';
  const partySize = activeReservation ? getReservationPartySize(activeReservation) : 0;
  const tableNumber = activeReservation ? getReservationTableNumber(activeReservation) : null;
  const restaurantRecord =
    activeReservation?.restaurant && typeof activeReservation.restaurant === 'object'
      ? (activeReservation.restaurant as Record<string, unknown>)
      : null;
  const restaurantName = restaurantRecord ? getRecordValue(restaurantRecord, 'name') : null;

  const canCheckIn =
    reservationStatus === ReservationStatus.pending ||
    reservationStatus === ReservationStatus.confirmed;
  const isCheckedIn = reservationStatus === ReservationStatus.seated;
  const isActionLoading = checkingIn || cancelling;

  return (
    <>
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
      <HeaderDrawer title="Đặt bàn" />
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        className="flex-1">
        <View className="p-4">
          {activeReservation ? (
            <ReservationCard
              title={restaurantName || 'Nhà hàng'}
              subtitle={reservationId ? `#${reservationId.slice(-8).toUpperCase()}` : '#---'}
              statusLabel={getReservationStatusLabelCustomer(reservationStatus)}
              statusVariant={getReservationStatusVariant(reservationStatus)}
              dateLabel={dateLabel}
              timeLabel={timeLabel}
              partySize={partySize || 0}
              tableNumber={tableNumber || 'TBD'}
              notes={(activeReservation as ReservationRecord).specialRequests as string | null}
            />
          ) : (
            <Blank
              icon={Calendar}
              title="Chưa có đặt bàn"
              description="Hãy đặt bàn để giữ chỗ tại nhà hàng."
              className="py-6"
            />
          )}
        </View>
      </ScrollView>
      <View
        className="border-t border-border bg-background p-4" // px-4 pb-8 pt-4
      >
        {activeReservation && reservationId ? (
          <View className="flex-row items-center justify-between gap-4">
            {canCheckIn && (
              <>
                <Button
                  className="flex-1"
                  onPress={() => handleCheckIn(reservationId)}
                  disabled={isActionLoading}>
                  <Icon as={CheckCircle} size={16} className="mr-2 text-background" />
                  <Text>Check-in</Text>
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onPress={() => handleCancel(reservationId)}
                  disabled={isActionLoading}>
                  <Icon as={XCircle} size={16} className="mr-2" />
                  <Text>Hủy đặt bàn</Text>
                </Button>
              </>
            )}
            {isCheckedIn && (
              <Button className="flex-1" onPress={() => router.push('/(shared)/menu' as any)}>
                <Text>Đặt món</Text>
              </Button>
            )}
          </View>
        ) : null}
        {!activeReservation && (
          <View className="flex-row items-center justify-between gap-4">
            <Button
              className="flex-1"
              onPress={() => router.push('/(customer)/reservation/new' as any)}>
              <Text>Đặt bàn mới</Text>
            </Button>
          </View>
        )}
      </View>
    </>
  );
}
