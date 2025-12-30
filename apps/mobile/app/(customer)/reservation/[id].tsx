import React, { useMemo } from 'react';
import { View, ScrollView, Pressable, Linking, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  Users, 
  MapPin,
  Phone,
  Mail,
  FileText,
  RefreshCcw,
  AlertCircle,
  XCircle,
  Navigation,
  MessageCircle
} from 'lucide-react-native';
import { 
  useGetReservationByIdQuery,
  useCancelReservationMutation 
} from '@/state/api';
import { Indicator } from '@/components/layout/indicator';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import {
  getRecordValue,
  getReservationDate,
  getReservationId,
  getReservationPartySize,
  getReservationStatusValue,
  getReservationTableNumber,
  toStringValue,
} from '@/lib/utils/formatters';
import { Reservation, ReservationStatus } from '@/constants/interfaces';
import {
  getReservationStatusLabelDetail,
  getReservationStatusVariant,
  normalizeReservationStatus,
} from '@/lib/utils/renderers';

type ReservationRecord = Partial<Reservation> & Record<string, unknown>;

export default function ReservationDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  
  const { 
    data: reservationResponse, 
    isLoading, 
    error, 
    refetch 
  } = useGetReservationByIdQuery(id as string);

  const reservation = useMemo(() => {
    if (!reservationResponse) return null;
    const record = (reservationResponse as { data?: ReservationRecord }).data;
    return (record ?? reservationResponse) as ReservationRecord;
  }, [reservationResponse]);

  const [cancelReservation, { isLoading: cancelling }] = useCancelReservationMutation();
  const alertDialog = useAlertDialog();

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
      const url = Platform.OS === 'ios' 
        ? `maps://app?daddr=${address}`
        : `geo:0,0?q=${address}`;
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
          <AlertCircle size={48} className="text-destructive mb-4" />
          <Text className="text-lg font-semibold text-center mb-2">
            Không thể tải thông tin đặt bàn
          </Text>
          <Text className="text-muted-foreground text-center mb-4">
            {error?.message || 'Vui lòng thử lại sau'}
          </Text>
          <Button onPress={() => refetch()}>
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
  const formattedDate = reservationDate
    ? reservationDate.toLocaleDateString('vi-VN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Không rõ ngày';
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
  const restaurantAddress = restaurantRecord
    ? toStringValue(restaurantRecord.address)
    : '';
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
    <SafeAreaView className="flex-1 bg-background">
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
      {/* Header */}
      <View className="flex-row items-center justify-between p-4 border-b border-border">
        <View className="flex-row items-center flex-1">
          <Pressable onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} />
          </Pressable>
          <View className="flex-1">
            <Text className="text-xl font-bold">Chi tiết đặt bàn</Text>
            <Text className="text-sm text-muted-foreground">
              #{reservationId || '---'}
            </Text>
          </View>
        </View>
        <Pressable onPress={() => refetch()}>
          <RefreshCcw size={20} className="text-muted-foreground" />
        </Pressable>
      </View>

      <ScrollView className="flex-1 p-6">
        {/* Status Card */}
        <Card className="mb-4">
          <CardContent className="pt-6">
            <View className="items-center">
              <Badge variant={statusVariant} className="mb-3">
                <Text>{statusLabel}</Text>
              </Badge>
              <Text className="text-sm text-muted-foreground text-center">
                Đặt ngày: {new Date(reservation.createdAt!).toLocaleDateString('vi-VN')}
              </Text>
            </View>
          </CardContent>
        </Card>

        {/* Restaurant Info */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="flex-row items-center">
              <MapPin size={18} className="mr-2" />
              Thông tin nhà hàng
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <View>
              <Text className="text-lg font-semibold">
                {restaurantName || 'Nhà hàng'}
              </Text>
              <Text className="text-sm text-muted-foreground mt-1">
                {restaurantAddress || 'Địa chỉ chưa cập nhật'}
              </Text>
            </View>

            {restaurantPhone && (
              <Pressable 
                onPress={handleCallRestaurant}
                className="flex-row items-center py-2"
              >
                <Phone size={16} className="text-primary mr-2" />
                <Text className="text-primary">
                  {toStringValue(restaurantPhone)}
                </Text>
              </Pressable>
            )}

            {restaurantEmail && (
              <View className="flex-row items-center">
                <Mail size={16} className="text-muted-foreground mr-2" />
                <Text className="text-sm">{toStringValue(restaurantEmail)}</Text>
              </View>
            )}

            <Separator />

            <Button 
              variant="outline" 
              onPress={handleGetDirections}
              className="flex-row items-center justify-center"
            >
              <Navigation size={16} className="mr-2" />
              <Text>Chỉ đường</Text>
            </Button>
          </CardContent>
        </Card>

        {/* Reservation Details */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle>Thông tin đặt bàn</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Date & Time */}
            <View className="flex-row items-start">
              <Calendar size={20} className="text-muted-foreground mr-3 mt-0.5" />
              <View className="flex-1">
                <Text className="text-sm text-muted-foreground">Ngày đặt</Text>
                <Text className="font-medium mt-1">{formattedDate}</Text>
              </View>
            </View>

            <View className="flex-row items-start">
              <Clock size={20} className="text-muted-foreground mr-3 mt-0.5" />
              <View className="flex-1">
                <Text className="text-sm text-muted-foreground">Giờ đặt</Text>
                <Text className="font-medium mt-1">
                  {reservationTime || 'Chưa cập nhật'}
                </Text>
              </View>
            </View>

            {/* Guests */}
            <View className="flex-row items-start">
              <Users size={20} className="text-muted-foreground mr-3 mt-0.5" />
              <View className="flex-1">
                <Text className="text-sm text-muted-foreground">Số lượng khách</Text>
                <Text className="font-medium mt-1">{partySize || 0} người</Text>
              </View>
            </View>

            {/* Table */}
            {tableNumber ? (
              <View className="flex-row items-start">
                <MapPin size={20} className="text-muted-foreground mr-3 mt-0.5" />
                <View className="flex-1">
                  <Text className="text-sm text-muted-foreground">Bàn số</Text>
                  <Text className="font-medium mt-1">
                    Bàn {String(tableNumber)} - {tableInfo?.capacity ?? '-'} chỗ
                  </Text>
                </View>
              </View>
            ) : (
              <></>
            )}
          </CardContent>
        </Card>

        {/* Contact Information */}
        {(reservation.customerName || reservation.customerPhone || reservation.customerEmail) && (
          <Card className="mb-4">
            <CardHeader>
              <CardTitle>Thông tin liên hệ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {reservation.customerName && (
                <View>
                  <Text className="text-sm text-muted-foreground">Họ tên</Text>
                  <Text className="font-medium mt-1">{reservation.customerName}</Text>
                </View>
              )}

              {reservation.customerPhone && (
                <View>
                  <Text className="text-sm text-muted-foreground">Số điện thoại</Text>
                  <Text className="font-medium mt-1">{reservation.customerPhone}</Text>
                </View>
              )}

              {reservation.customerEmail && (
                <View>
                  <Text className="text-sm text-muted-foreground">Email</Text>
                  <Text className="font-medium mt-1">{reservation.customerEmail}</Text>
                </View>
              )}
            </CardContent>
          </Card>
        )}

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

        {/* Actions */}
        <View className="space-y-3 mb-6">
          {canCancel && !isPast && (
            <Button 
              variant="destructive" 
              onPress={handleCancel}
              disabled={cancelling}
              className="flex-row items-center justify-center"
            >
              {cancelling ? (
                <Indicator size="small" color="white" inline />
              ) : (
                <>
                  <XCircle size={18} className="mr-2" />
                  <Text>Hủy đặt bàn</Text>
                </>
              )}
            </Button>
          )}

          <Button 
            variant="outline"
            onPress={handleContactSupport}
            className="flex-row items-center justify-center"
          >
            <MessageCircle size={18} className="mr-2" />
            <Text>Liên hệ hỗ trợ</Text>
          </Button>

          {reservationStatus === ReservationStatus.completed && (
            <Button 
              variant="default"
              onPress={() => router.push('/(customer)/reservation/new' as any)}
              className="flex-row items-center justify-center"
            >
              <Calendar size={18} className="mr-2" />
              <Text>Đặt bàn lại</Text>
            </Button>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
