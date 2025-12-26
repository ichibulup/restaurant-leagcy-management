import React from 'react';
import { View, ScrollView, Pressable, ActivityIndicator, Linking, Alert } from 'react-native';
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

const STATUS_COLORS: Record<string, 'default' | 'secondary' | 'destructive'> = {
  PENDING: 'secondary',
  CONFIRMED: 'default',
  CANCELLED: 'destructive',
  COMPLETED: 'default',
  NO_SHOW: 'destructive',
  SEATED: 'default',
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  CANCELLED: 'Đã hủy',
  COMPLETED: 'Hoàn thành',
  NO_SHOW: 'Không đến',
  SEATED: 'Đang phục vụ',
};

export default function ReservationDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  
  const { 
    data: reservation, 
    isLoading, 
    error, 
    refetch 
  } = useGetReservationByIdQuery(id as string);

  const [cancelReservation, { isLoading: cancelling }] = useCancelReservationMutation();

  const handleCancel = () => {
    Alert.alert(
      'Hủy đặt bàn',
      'Bạn có chắc chắn muốn hủy đặt bàn này?',
      [
        { text: 'Không', style: 'cancel' },
        {
          text: 'Hủy đặt bàn',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelReservation(id as string).unwrap();
              Alert.alert('Thành công', 'Đã hủy đặt bàn');
              router.back();
            } catch (error: any) {
              Alert.alert('Lỗi', error?.data?.message || 'Không thể hủy đặt bàn');
            }
          },
        },
      ]
    );
  };

  const handleCallRestaurant = () => {
    if (reservation?.restaurant?.phone) {
      Linking.openURL(`tel:${reservation.restaurant.phone}`);
    }
  };

  const handleGetDirections = () => {
    if (reservation?.restaurant?.address) {
      const address = encodeURIComponent(reservation.restaurant.address);
      const url = Platform.OS === 'ios' 
        ? `maps://app?daddr=${address}`
        : `geo:0,0?q=${address}`;
      Linking.openURL(url);
    }
  };

  const handleContactSupport = () => {
    // Navigate to support or open messaging
    Alert.alert('Hỗ trợ', 'Chức năng đang phát triển');
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center p-6">
          <ActivityIndicator size="large" />
          <Text className="text-muted-foreground mt-4">Đang tải thông tin đặt bàn...</Text>
        </View>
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
            {error?.data?.message || 'Vui lòng thử lại sau'}
          </Text>
          <Button onPress={() => refetch()}>
            <RefreshCcw size={16} className="mr-2" />
            <Text>Thử lại</Text>
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  const reservationDate = new Date(reservation.reservationDate);
  const formattedDate = reservationDate.toLocaleDateString('vi-VN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const canCancel = ['PENDING', 'CONFIRMED'].includes(reservation.status);
  const isPast = reservationDate < new Date();

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row items-center justify-between p-4 border-b border-border">
        <View className="flex-row items-center flex-1">
          <Pressable onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} />
          </Pressable>
          <View className="flex-1">
            <Text className="text-xl font-bold">Chi tiết đặt bàn</Text>
            <Text className="text-sm text-muted-foreground">
              #{reservation.reservationId}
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
              <Badge variant={STATUS_COLORS[reservation.status]} className="mb-3">
                <Text>{STATUS_LABELS[reservation.status]}</Text>
              </Badge>
              <Text className="text-sm text-muted-foreground text-center">
                Đặt ngày: {new Date(reservation.createdAt).toLocaleDateString('vi-VN')}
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
              <Text className="text-lg font-semibold">{reservation.restaurant?.name}</Text>
              <Text className="text-sm text-muted-foreground mt-1">
                {reservation.restaurant?.address}
              </Text>
            </View>

            {reservation.restaurant?.phone && (
              <Pressable 
                onPress={handleCallRestaurant}
                className="flex-row items-center py-2"
              >
                <Phone size={16} className="text-primary mr-2" />
                <Text className="text-primary">{reservation.restaurant.phone}</Text>
              </Pressable>
            )}

            {reservation.restaurant?.email && (
              <View className="flex-row items-center">
                <Mail size={16} className="text-muted-foreground mr-2" />
                <Text className="text-sm">{reservation.restaurant.email}</Text>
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
                <Text className="font-medium mt-1">{reservation.reservationTime}</Text>
              </View>
            </View>

            {/* Guests */}
            <View className="flex-row items-start">
              <Users size={20} className="text-muted-foreground mr-3 mt-0.5" />
              <View className="flex-1">
                <Text className="text-sm text-muted-foreground">Số lượng khách</Text>
                <Text className="font-medium mt-1">{reservation.numberOfGuests} người</Text>
              </View>
            </View>

            {/* Table */}
            {reservation.table && (
              <View className="flex-row items-start">
                <MapPin size={20} className="text-muted-foreground mr-3 mt-0.5" />
                <View className="flex-1">
                  <Text className="text-sm text-muted-foreground">Bàn số</Text>
                  <Text className="font-medium mt-1">
                    Bàn {reservation.table.tableNumber} - {reservation.table.capacity} chỗ
                  </Text>
                </View>
              </View>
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
                <ActivityIndicator color="white" />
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

          {reservation.status === 'COMPLETED' && (
            <Button 
              variant="default"
              onPress={() => router.push('/(customer)/reservations/new' as any)}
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
