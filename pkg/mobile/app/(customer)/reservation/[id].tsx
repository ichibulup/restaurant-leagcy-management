import React, { useMemo, useState } from 'react';
import { Linking, Platform, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Icon } from '@/components/ui/icon';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertCircle,
  Calendar,
  FileText,
  Mail,
  MessageCircle,
  Navigation,
  Phone,
  RefreshCcw,
  XCircle,
} from 'lucide-react-native';
import { useCancelReservationMutation, useGetReservationByIdQuery } from '@/state/api';
import { Indicator } from '@/components/layout/indicator';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import {
  formatDateViLong,
  formatDateTime,
  getRecordValue,
  getReservationDate,
  getReservationId,
  getReservationPartySize,
  getReservationStatusValue,
  getReservationTableNumber,
  toStringValue,
} from '@/lib/utils/formatters';
import { Reservation, ReservationStatus, UserRole } from '@/lib/interfaces';
import { testUser } from 'lib/constants';
import {
  getReservationStatusLabelDetail,
  getReservationStatusVariant,
  normalizeReservationStatus,
} from '@/lib/utils/renderers';
import { HeaderBack } from '@/components/layout/header';
import { AvatarOrder } from '@/components/element/avatar';

type ReservationRecord = Partial<Reservation> & Record<string, unknown>;

export default function ReservationDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const {
    data: reservationResponse,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetReservationByIdQuery(id as string);

  const reservation = useMemo(() => {
    if (!reservationResponse) return null;
    const record = (reservationResponse as { data?: ReservationRecord }).data;
    return (record ?? reservationResponse) as ReservationRecord;
  }, [reservationResponse]);

  const [cancelReservation, { isLoading: cancelling }] = useCancelReservationMutation();
  const alertDialog = useAlertDialog();
  const errorMessage =
    error && typeof error === 'object' && 'data' in error
      ? ((error as { data?: { message?: string } }).data?.message ?? 'Vui lòng thử lại sau')
      : 'Vui lòng thử lại sau';

  const handleCancel = () => {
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
              await cancelReservation(id as string).unwrap();
              alertDialog.showAlert({
                title: 'Thành công',
                description: 'Đã hủy đặt bàn',
                actions: [
                  {
                    label: 'Đóng',
                    isCancel: true,
                    onPress: () => router.back(),
                  },
                ],
              });
            } catch (error: any) {
              alertDialog.showAlert({
                title: 'Lỗi',
                description: error?.data?.message || 'Không thể hủy đặt bàn',
              });
            }
          },
        },
      ],
    });
  };

  const handleCallRestaurant = () => {
    const phoneValue = restaurantPhone ? toStringValue(restaurantPhone) : '';
    if (phoneValue) {
      Linking.openURL(`tel:${phoneValue}`);
    }
  };

  const handleGetDirections = () => {
    if (restaurantAddress) {
      const address = encodeURIComponent(restaurantAddress);
      const url = Platform.OS === 'ios' ? `maps://app?daddr=${address}` : `geo:0,0?q=${address}`;
      Linking.openURL(url);
    }
  };

  const handleContactSupport = () => {
    // Navigate to support or open messaging
    alertDialog.showAlert({
      title: 'Hỗ trợ',
      description: 'Chức năng đang phát triển',
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <Indicator text="Đang tải thông tin đặt bàn..." />
      </SafeAreaView>
    );
  }

  if (error || !reservation) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center p-6">
          <AlertCircle size={48} className="mb-4 text-destructive" />
          <Text className="mb-2 text-center text-lg font-semibold">
            Không thể tải thông tin đặt bàn
          </Text>
          <Text className="mb-4 text-center text-muted-foreground">
            {errorMessage}
          </Text>
          <Button onPress={refetch}>
            <RefreshCcw size={16} className="mr-2" />
            <Text>Thử lại</Text>
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  const reservationRecord = reservation;
  const reservationId = getReservationId(reservationRecord);
  const reservationStatus = normalizeReservationStatus(
    getReservationStatusValue(reservationRecord)
  );
  const reservationDateValue = getReservationDate(reservationRecord);
  const reservationDate = reservationDateValue
    ? new Date(reservationDateValue as string | Date)
    : null;
  const formattedDate = formatDateViLong(reservationDateValue, 'Không rõ ngày');
  const reservationTimeValue = getRecordValue(
    reservationRecord,
    'reservationTime',
    'reservation_time'
  );
  const reservationTime = reservationTimeValue ? toStringValue(reservationTimeValue) : null;
  const partySize = getReservationPartySize(reservationRecord);
  const tableNumber = getReservationTableNumber(reservationRecord);
  const tableInfo = (reservationRecord.table ?? reservationRecord.tables) as
    | { capacity?: number | string | null }
    | null
    | undefined;
  const restaurantRecord =
    reservationRecord.restaurant && typeof reservationRecord.restaurant === 'object'
      ? (reservationRecord.restaurant as Record<string, unknown>)
      : null;
  const restaurantName = restaurantRecord ? toStringValue(restaurantRecord.name) : '';
  const restaurantAddress = restaurantRecord ? toStringValue(restaurantRecord.address) : '';
  const restaurantPhone = restaurantRecord
    ? getRecordValue(restaurantRecord, 'phoneNumber', 'phone')
    : null;
  const restaurantEmail = restaurantRecord ? getRecordValue(restaurantRecord, 'email') : null;

  const statusLabel = getReservationStatusLabelDetail(reservationStatus);
  const statusVariant = getReservationStatusVariant(reservationStatus);
  const canCancel =
    reservationStatus === ReservationStatus.pending ||
    reservationStatus === ReservationStatus.confirmed;
  const isPast = reservationDate ? reservationDate < new Date() : false;

  return (
    <>
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
      {/* Header */}
      <HeaderBack title="Chi tiết đặt bàn" icon={RefreshCcw} action={refetch} />

      <ScrollView
        className="flex-1 p-4"
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing && isFetching}
            onRefresh={async () => {
              if (isRefreshing) return;
              setIsRefreshing(true);
              await refetch();
              setIsRefreshing(false);
            }}
          />
        }>
        <Card className="mb-4 gap-4 p-0">
          <CardHeader className="p-4 pb-0">
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <CardTitle>Thông tin đơn hàng</CardTitle>
                {/*<CardDescription className="mt-1 flex-row items-center">*/}
                {/*  <Clock size={14} className="text-muted-foreground mr-1" />*/}
                {/*  <Text className="text-sm text-muted-foreground">{createdAtLabel}</Text>*/}
                {/*</CardDescription>*/}
              </View>
              <Badge className="rounded-md" variant={statusVariant}>
                <Text className="text-xs">{statusLabel}</Text>
              </Badge>
            </View>
          </CardHeader>
          <CardContent className="gap-2 px-4">
            <AvatarOrder
              className="p-0 pb-2"
              outline="border-muted"
              user={{
                ...testUser,
                fullName: reservation.customerName,
                email: reservation.customerEmail!,
              }!}
            />
            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-muted-foreground">Mã đơn</Text>
              <Text className="text-sm font-medium">{"X"}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-sm text-muted-foreground">Loại đơn hàng</Text>
              <Text className="text-sm font-medium">{'X'}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-sm text-muted-foreground">Nhà hàng</Text>
              <Text className="text-sm font-medium">{restaurantName || 'Nhà hàng'}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-sm text-muted-foreground">Địa chỉ</Text>
              <Text className="text-sm font-medium">
                {restaurantAddress || 'Địa chỉ chưa cập nhật'}
              </Text>
            </View>

            {restaurantPhone && (
              <Pressable onPress={handleCallRestaurant} className="flex-row items-center py-2">
                <Phone size={16} className="mr-2 text-primary" />
                <Text className="text-primary">{toStringValue(restaurantPhone)}</Text>
              </Pressable>
            )}

            {restaurantEmail && (
              <View className="flex-row items-center">
                <Mail size={16} className="mr-2 text-muted-foreground" />
                <Text className="text-sm">{toStringValue(restaurantEmail)}</Text>
              </View>
            )}
          </CardContent>
          <CardFooter className="flex-row items-center justify-between border-t border-border p-4">
            <Text className="text-sm text-muted-foreground">Ngày đặt</Text>
            <Text className="text-sm font-medium">
              {formatDateTime({ date: reservation.createdAt! })}
            </Text>

            <Button
              variant="outline"
              onPress={handleGetDirections}
              className="flex-row items-center justify-center">
              <Navigation size={16} className="mr-2" />
              <Text>Chỉ đường</Text>
            </Button>
          </CardFooter>
        </Card>
        {/* Status Card */}

        {/* Contact Information */}

        {/* Reservation Details */}
        <Card className="mb-4 gap-4 p-0">
          <CardHeader className="p-4 pb-0">
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <CardTitle className="text-base">Thông tin đặt bàn</CardTitle>
              </View>
              {/*{deliveryStatusLabel && (*/}
              {/*  <Badge className="rounded-md">*/}
              {/*    <Text className="text-xs">{deliveryStatusLabel}</Text>*/}
              {/*  </Badge>*/}
              {/*)}*/}
            </View>
          </CardHeader>
          <CardContent className="gap-2 px-4">
            {/* Date & Time */}
            <View className="flex-row justify-between">
              {/*<Calendar size={20} className="mr-3 mt-0.5 text-muted-foreground" />*/}
              <Text className="text-sm text-muted-foreground">Ngày đến</Text>
              <Text className="text-sm font-medium">{formattedDate}</Text>
            </View>

            <View className="flex-row justify-between">
              {/*<Clock size={20} className="mr-3 mt-0.5 text-muted-foreground" />*/}
              <Text className="text-sm text-muted-foreground">Giờ đến</Text>
              <Text className="text-sm font-medium">{reservationTime || 'Chưa cập nhật'}</Text>
            </View>

            {/* Guests */}
            <View className="flex-row justify-between">
              {/*<Users size={20} className="mr-3 mt-0.5 text-muted-foreground" />*/}
              <Text className="text-sm text-muted-foreground">Số lượng khách</Text>
              <Text className="text-sm font-medium">{partySize || 0} người</Text>
            </View>

            {/* Table */}
            {tableNumber ? (
              <View className="flex-row justify-between">
                {/*<MapPin size={20} className="mr-3 mt-0.5 text-muted-foreground" />*/}
                <Text className="text-sm text-muted-foreground">Bàn</Text>
                <Text className="text-sm font-medium">
                  Bàn {String(tableNumber)} - {tableInfo?.capacity ?? '-'} chỗ
                </Text>
              </View>
            ) : (
              <></>
            )}
          </CardContent>
          <CardFooter className="flex-row items-center justify-between border-t border-border p-4">
            <Text className="text-sm text-muted-foreground">Liên hệ</Text>
            <Text className="text-sm font-medium">{reservation.customerPhone ?? '0869692098'}</Text>
          </CardFooter>
        </Card>

        {/* Special Requests */}
        {reservation.specialRequests && (
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="flex-row items-center">
                <FileText size={18} className="mr-2" />
                Yêu cầu đặc biệt
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Text className="text-sm">{reservation.specialRequests}</Text>
            </CardContent>
          </Card>
        )}
      </ScrollView>

      <SafeAreaView edges={['bottom']} className="border-t border-border bg-background p-4 pb-0">
        {/* Actions */}
        <View className="flex-row items-center justify-between gap-4">
          <Button
            variant="outline"
            onPress={handleContactSupport}
            className="flex-1 flex-row items-center justify-center">
            <Icon as={MessageCircle} size={18} className="mr-2" />
            <Text>Liên hệ hỗ trợ</Text>
          </Button>
          {canCancel && !isPast ? (
            <Button
              variant="destructive"
              onPress={handleCancel}
              disabled={cancelling}
              className="flex-1 flex-row items-center justify-center">
              {cancelling ? (
                <Indicator size="small" color="white" inline />
              ) : (
                <>
                  <Icon as={XCircle} size={18} className="mr-2" />
                  <Text>Hủy đặt bàn</Text>
                </>
              )}
            </Button>
          ) : reservationStatus === ReservationStatus.completed ? (
            <Button
              variant="default"
              onPress={() => router.push('/(customer)/reservation/new' as any)}
              className="flex-1 flex-row items-center justify-center">
              <Icon as={Calendar} size={18} className="mr-2 text-background" />
              <Text>Đặt bàn lại</Text>
            </Button>
          ) : null}
        </View>
      </SafeAreaView>
    </>
  );
}
