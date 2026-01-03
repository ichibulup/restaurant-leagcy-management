import React, { useState, useMemo } from 'react';
import { View, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Calendar, 
  Clock, 
  Users, 
  MapPin, 
  Plus,
  RefreshCcw,
  CalendarCheck,
  AlertCircle
} from 'lucide-react-native';
import { useGetMyReservationsQuery } from '@/state/api';
import { Blank, Indicator } from '@/components/layout/indicator';
import { ReservationForm } from '@/components/form/mock/restaurant';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import {
  getArrayData,
  getRecordValue,
  getReservationDate,
  getReservationId,
  getReservationPartySize,
  getReservationStatusValue,
  getReservationTableNumber,
} from '@/lib/utils/formatters';
import type { Reservation } from '@/constants/interfaces';
import { ReservationStatus } from '@/constants/interfaces';
import {
  getReservationStatusLabelCustomer,
  getReservationStatusVariant,
  normalizeReservationStatus,
} from '@/lib/utils/renderers';

type ReservationRecord = Partial<Reservation> & Record<string, unknown>;

export default function CustomerReservationsScreen() {
  const router = useRouter();
  const { data: reservations = [], isLoading, error, refetch } = useGetMyReservationsQuery();
  const reservationRecords = useMemo(
    () => getArrayData<ReservationRecord>(reservations),
    [reservations]
  );
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('all');
  const [showForm, setShowForm] = useState(false);
  const alertDialog = useAlertDialog();

  // Filter reservations
  const filteredReservations = useMemo(() => {
    const now = new Date();

    return reservationRecords
      .filter((reservation) => {
        const status = normalizeReservationStatus(
          getReservationStatusValue(reservation)
        );
        const reservationDateValue = getReservationDate(reservation);
        const reservationDate = reservationDateValue
          ? new Date(reservationDateValue as string | Date)
          : null;

        if (filter === 'upcoming') {
          return (
            Boolean(reservationDate && reservationDate >= now) &&
            status !== ReservationStatus.cancelled &&
            status !== ReservationStatus.completed &&
            status !== ReservationStatus.noShow
          );
        }
        if (filter === 'past') {
          return (
            Boolean(reservationDate && reservationDate < now) ||
            status === ReservationStatus.cancelled ||
            status === ReservationStatus.completed ||
            status === ReservationStatus.noShow
          );
        }

        return true;
      })
      .sort((a, b) => {
        const aDate = getReservationDate(a);
        const bDate = getReservationDate(b);
        const aTime = aDate ? new Date(aDate as string | Date).getTime() : 0;
        const bTime = bDate ? new Date(bDate as string | Date).getTime() : 0;
        return bTime - aTime;
      });
  }, [reservationRecords, filter]);

  // Statistics
  const statistics = useMemo(() => {
    const now = new Date();
    return {
      total: reservationRecords.length,
      upcoming: reservationRecords.filter((reservation) => {
        const status = normalizeReservationStatus(
          getReservationStatusValue(reservation)
        );
        const reservationDateValue = getReservationDate(reservation);
        const reservationDate = reservationDateValue
          ? new Date(reservationDateValue as string | Date)
          : null;
        return (
          Boolean(reservationDate && reservationDate >= now) &&
          status !== ReservationStatus.cancelled &&
          status !== ReservationStatus.completed &&
          status !== ReservationStatus.noShow
        );
      }).length,
      completed: reservationRecords.filter((reservation) =>
        normalizeReservationStatus(getReservationStatusValue(reservation)) ===
        ReservationStatus.completed
      ).length,
    };
  }, [reservationRecords]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleReservationSuccess = () => {
    setShowForm(false);
    refetch();
    alertDialog.showAlert({
      title: 'Đặt bàn thành công',
      description: 'Đơn đặt bàn của bạn đã được ghi nhận.',
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <Indicator text="Đang tải danh sách đặt bàn..." />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center p-6">
          <AlertCircle size={64} className="text-destructive mb-4" />
          <Text className="text-destructive text-center mb-4">
            Không thể tải danh sách đặt bàn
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
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        className="flex-1"
      >
        {/* Header */}
        <View className="p-6 pb-4">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-3xl font-bold">Đặt bàn</Text>
            <Button
              variant={showForm ? 'outline' : 'default'}
              onPress={() => setShowForm((prev) => !prev)}
            >
              <Plus size={18} className="mr-2" />
              <Text>{showForm ? 'Đóng' : 'Đặt mới'}</Text>
            </Button>
          </View>
          <Text className="text-muted-foreground">
            Quản lý đặt bàn của bạn
          </Text>
        </View>

        {showForm && (
          <View className="px-6 pb-6">
            <ReservationForm
              onSuccess={handleReservationSuccess}
              onCancel={() => setShowForm(false)}
            />
          </View>
        )}

        {/* Statistics */}
        <View className="px-6 pb-4">
          <View className="flex-row gap-3">
            <Card className="flex-1">
              <CardHeader className="pb-2">
                <CardDescription>Tổng số</CardDescription>
                <CardTitle className="text-2xl">{statistics.total}</CardTitle>
              </CardHeader>
            </Card>
            
            <Card className="flex-1">
              <CardHeader className="pb-2">
                <CardDescription>Sắp tới</CardDescription>
                <CardTitle className="text-2xl text-blue-600">
                  {statistics.upcoming}
                </CardTitle>
              </CardHeader>
            </Card>
            
            <Card className="flex-1">
              <CardHeader className="pb-2">
                <CardDescription>Hoàn thành</CardDescription>
                <CardTitle className="text-2xl text-green-600">
                  {statistics.completed}
                </CardTitle>
              </CardHeader>
            </Card>
          </View>
        </View>

        {/* Filters */}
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
              variant={filter === 'upcoming' ? 'default' : 'outline'}
              size="sm"
              onPress={() => setFilter('upcoming')}
              className="flex-1"
            >
              <Text>Sắp tới</Text>
            </Button>
            <Button
              variant={filter === 'past' ? 'default' : 'outline'}
              size="sm"
              onPress={() => setFilter('past')}
              className="flex-1"
            >
              <Text>Đã qua</Text>
            </Button>
          </View>
        </View>

        {/* Reservations List */}
        <View className="px-6 pb-6">
          {filteredReservations.length === 0 ? (
            <View className="py-8">
              <Blank
                icon={CalendarCheck}
                title="Không có đặt bàn nào"
                description={
                  filter === 'upcoming'
                    ? 'Bạn chưa có đặt bàn sắp tới.'
                    : filter === 'past'
                      ? 'Chưa có lịch sử đặt bàn.'
                      : 'Bạn chưa đặt bàn lần nào.'
                }
                className="py-6"
              />
              <Button
                onPress={() => setShowForm(true)}
                className="self-center"
              >
                <Text>Đặt bàn mới</Text>
              </Button>
            </View>
          ) : (
            filteredReservations.map((reservation) => {
              const reservationId = getReservationId(reservation);
              const statusKey = normalizeReservationStatus(
                getReservationStatusValue(reservation)
              );
              const formattedDate = (() => {
                const reservationDateValue = getReservationDate(reservation);
                if (!reservationDateValue) return 'Không rõ thời gian';
                return new Date(reservationDateValue as string | Date).toLocaleDateString(
                  'vi-VN',
                  {
                    weekday: 'short',
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  }
                );
              })();
              const reservationTimeValue = getRecordValue(
                reservation,
                'reservationTime',
                'reservation_time'
              );
              const reservationTime = reservationTimeValue
                ? String(reservationTimeValue)
                : null;
              const tableNumber = getReservationTableNumber(reservation);

              return (
                <Card 
                  key={reservationId || `reservation-${formattedDate}`} 
                  className="mb-4"
                  onPress={() =>
                    reservationId
                      ? router.push(`/(customer)/reservation/${reservationId}` as any)
                      : undefined
                  }
                >
                  <CardHeader>
                    <View className="flex-row items-center justify-between">
                      <View className="flex-1">
                        <CardTitle className="text-base">
                          {(reservation as ReservationRecord).restaurant?.name || 'Nhà hàng'}
                        </CardTitle>
                        <CardDescription className="mt-1">
                          {reservationId ? `#${reservationId.slice(-8).toUpperCase()}` : '#---'}
                        </CardDescription>
                      </View>
                      <Badge variant={getReservationStatusVariant(statusKey)}>
                        <Text className="text-xs">
                          {getReservationStatusLabelCustomer(statusKey)}
                        </Text>
                      </Badge>
                    </View>
                  </CardHeader>

                  <CardContent>
                    <View className="space-y-2">
                      {/* Date & Time */}
                      <View className="flex-row items-center">
                        <Calendar size={16} className="text-muted-foreground mr-2" />
                        <Text className="text-sm text-muted-foreground flex-1">
                          {formattedDate}
                        </Text>
                        <Clock size={16} className="text-muted-foreground mr-2" />
                        <Text className="text-sm text-muted-foreground">
                          {reservationTime || '--:--'}
                        </Text>
                      </View>

                      {/* Guests & Table */}
                      <View className="flex-row items-center">
                        <Users size={16} className="text-muted-foreground mr-2" />
                        <Text className="text-sm text-muted-foreground flex-1">
                          {getReservationPartySize(reservation)} người
                        </Text>
                        <MapPin size={16} className="text-muted-foreground mr-2" />
                        <Text className="text-sm text-muted-foreground">
                          Bàn {tableNumber || 'TBD'}
                        </Text>
                      </View>

                      {/* Special Requests */}
                      {(reservation as ReservationRecord).specialRequests && (
                        <>
                          <Separator />
                          <Text className="text-sm text-muted-foreground italic" numberOfLines={2}>
                            {(reservation as ReservationRecord).specialRequests}
                          </Text>
                        </>
                      )}
                    </View>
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
