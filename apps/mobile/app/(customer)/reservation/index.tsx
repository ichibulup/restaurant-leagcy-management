import React, { useState, useMemo } from 'react';
import { View, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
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
import { EmptyState } from '@/components/empty-state';
import type { Reservation } from '@/state/types';

const STATUS_COLORS: Record<string, 'default' | 'secondary' | 'destructive'> = {
  PENDING: 'secondary',
  CONFIRMED: 'default',
  CHECKED_IN: 'default',
  COMPLETED: 'default',
  CANCELLED: 'destructive',
  NO_SHOW: 'destructive',
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  CHECKED_IN: 'Đã check-in',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
  NO_SHOW: 'Không đến',
};

export default function CustomerReservationsScreen() {
  const router = useRouter();
  const { data: reservations = [], isLoading, error, refetch } = useGetMyReservationsQuery();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('all');

  // Filter reservations
  const filteredReservations = useMemo(() => {
    const now = new Date();
    
    return reservations.filter((reservation: Reservation) => {
      const reservationDate = new Date(reservation.reservationDate);
      
      if (filter === 'upcoming') {
        return reservationDate >= now && !['CANCELLED', 'COMPLETED', 'NO_SHOW'].includes(reservation.status);
      } else if (filter === 'past') {
        return reservationDate < now || ['CANCELLED', 'COMPLETED', 'NO_SHOW'].includes(reservation.status);
      }
      
      return true;
    }).sort((a: Reservation, b: Reservation) => {
      return new Date(b.reservationDate).getTime() - new Date(a.reservationDate).getTime();
    });
  }, [reservations, filter]);

  // Statistics
  const statistics = useMemo(() => {
    const now = new Date();
    return {
      total: reservations.length,
      upcoming: reservations.filter((r: Reservation) => 
        new Date(r.reservationDate) >= now && 
        !['CANCELLED', 'COMPLETED', 'NO_SHOW'].includes(r.status)
      ).length,
      completed: reservations.filter((r: Reservation) => r.status === 'COMPLETED').length,
    };
  }, [reservations]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
          <Text className="mt-4 text-muted-foreground">Đang tải danh sách đặt bàn...</Text>
        </View>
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
            <Button onPress={() => router.push('/(customer)/reservations/new' as any)}>
              <Plus size={18} className="mr-2" />
              <Text>Đặt mới</Text>
            </Button>
          </View>
          <Text className="text-muted-foreground">
            Quản lý đặt bàn của bạn
          </Text>
        </View>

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
            <EmptyState
              icon={CalendarCheck}
              title="Không có đặt bàn nào"
              description={
                filter === 'upcoming' 
                  ? 'Bạn chưa có đặt bàn sắp tới'
                  : filter === 'past'
                  ? 'Chưa có lịch sử đặt bàn'
                  : 'Bạn chưa đặt bàn lần nào'
              }
              actionLabel="Đặt bàn mới"
              onAction={() => router.push('/(customer)/reservations/new' as any)}
            />
          ) : (
            filteredReservations.map((reservation: Reservation) => {
              const reservationDate = new Date(reservation.reservationDate);
              const formattedDate = reservationDate.toLocaleDateString('vi-VN', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              });

              return (
                <Card 
                  key={reservation.reservationId} 
                  className="mb-4"
                  onPress={() => router.push(`/(customer)/reservations/${reservation.reservationId}` as any)}
                >
                  <CardHeader>
                    <View className="flex-row items-center justify-between">
                      <View className="flex-1">
                        <CardTitle className="text-base">
                          {reservation.restaurant?.name || 'Nhà hàng'}
                        </CardTitle>
                        <CardDescription className="mt-1">
                          #{reservation.reservationId.slice(-8).toUpperCase()}
                        </CardDescription>
                      </View>
                      <Badge variant={STATUS_COLORS[reservation.status]}>
                        <Text className="text-xs">{STATUS_LABELS[reservation.status]}</Text>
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
                          {reservation.reservationTime}
                        </Text>
                      </View>

                      {/* Guests & Table */}
                      <View className="flex-row items-center">
                        <Users size={16} className="text-muted-foreground mr-2" />
                        <Text className="text-sm text-muted-foreground flex-1">
                          {reservation.numberOfGuests} người
                        </Text>
                        <MapPin size={16} className="text-muted-foreground mr-2" />
                        <Text className="text-sm text-muted-foreground">
                          Bàn {reservation.table?.tableNumber || 'TBD'}
                        </Text>
                      </View>

                      {/* Special Requests */}
                      {reservation.specialRequests && (
                        <>
                          <Separator />
                          <Text className="text-sm text-muted-foreground italic" numberOfLines={2}>
                            {reservation.specialRequests}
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
