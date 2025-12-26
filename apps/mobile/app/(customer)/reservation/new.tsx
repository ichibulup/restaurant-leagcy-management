import React, { useState } from 'react';
import { View, ScrollView, Pressable, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Text } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  Users, 
  MapPin,
  FileText,
  CheckCircle,
  AlertCircle
} from 'lucide-react-native';
import { 
  useGetAllRestaurantsQuery,
  useGetAvailableTablesQuery,
  useCreateReservationMutation 
} from '@/state/api';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function NewReservationScreen() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    restaurantId: '',
    date: new Date(),
    time: '18:00',
    numberOfGuests: '2',
    specialRequests: '',
    customerName: '',
    customerPhone: '',
    customerEmail: '',
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const { data: restaurants = [], isLoading: loadingRestaurants } = useGetAllRestaurantsQuery();
  const { data: tables = [], isLoading: loadingTables } = useGetAvailableTablesQuery(
    {
      date: formData.date.toISOString().split('T')[0],
      time: formData.time,
      partySize: parseInt(formData.numberOfGuests) || 2,
    },
    { skip: !formData.restaurantId || !formData.date || !formData.time }
  );

  const [createReservation, { isLoading: creating }] = useCreateReservationMutation();

  const handleSubmit = async () => {
    try {
      if (!formData.restaurantId) {
        alert('Vui lòng chọn nhà hàng');
        return;
      }

      if (!tables || tables.length === 0) {
        alert('Không có bàn trống. Vui lòng chọn thời gian khác');
        return;
      }

      const result = await createReservation({
        restaurantId: formData.restaurantId,
        tableId: tables[0].tableId, // Auto select first available table
        reservationDate: formData.date.toISOString().split('T')[0],
        reservationTime: formData.time,
        numberOfGuests: parseInt(formData.numberOfGuests),
        specialRequests: formData.specialRequests,
        customerName: formData.customerName,
        customerPhone: formData.customerPhone,
        customerEmail: formData.customerEmail,
      }).unwrap();

      alert('Đặt bàn thành công!');
      router.push('/(customer)/reservations' as any);
    } catch (error: any) {
      alert(error?.data?.message || 'Không thể đặt bàn. Vui lòng thử lại.');
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setFormData({ ...formData, date: selectedDate });
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (selectedTime) {
      const hours = selectedTime.getHours().toString().padStart(2, '0');
      const minutes = selectedTime.getMinutes().toString().padStart(2, '0');
      setFormData({ ...formData, time: `${hours}:${minutes}` });
    }
  };

  const formattedDate = formData.date.toLocaleDateString('vi-VN', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row items-center p-4 border-b border-border">
        <Pressable onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} />
        </Pressable>
        <View className="flex-1">
          <Text className="text-xl font-bold">Đặt bàn mới</Text>
        </View>
      </View>

      <ScrollView className="flex-1 p-6">
        {/* Restaurant Selection */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="flex-row items-center">
              <MapPin size={18} className="mr-2" />
              Chọn nhà hàng
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Label>Nhà hàng *</Label>
            {loadingRestaurants ? (
              <ActivityIndicator className="mt-2" />
            ) : (
              <Select 
                value={formData.restaurantId} 
                onValueChange={(value) => setFormData({ ...formData, restaurantId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn nhà hàng" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {restaurants.map((restaurant: any) => (
                      <SelectItem 
                        key={restaurant.restaurantId} 
                        label={restaurant.name} 
                        value={restaurant.restaurantId} 
                      />
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
          </CardContent>
        </Card>

        {/* Date & Time */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="flex-row items-center">
              <Calendar size={18} className="mr-2" />
              Ngày và giờ
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Date Picker */}
            <View>
              <Label>Ngày đặt bàn *</Label>
              <Pressable onPress={() => setShowDatePicker(true)}>
                <View className="flex-row items-center border border-input rounded-md p-3 mt-2">
                  <Calendar size={16} className="text-muted-foreground mr-2" />
                  <Text>{formattedDate}</Text>
                </View>
              </Pressable>
              {showDatePicker && (
                <DateTimePicker
                  value={formData.date}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={handleDateChange}
                  minimumDate={new Date()}
                />
              )}
            </View>

            {/* Time Picker */}
            <View>
              <Label>Giờ đặt bàn *</Label>
              <Pressable onPress={() => setShowTimePicker(true)}>
                <View className="flex-row items-center border border-input rounded-md p-3 mt-2">
                  <Clock size={16} className="text-muted-foreground mr-2" />
                  <Text>{formData.time}</Text>
                </View>
              </Pressable>
              {showTimePicker && (
                <DateTimePicker
                  value={new Date(`2000-01-01T${formData.time}`)}
                  mode="time"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={handleTimeChange}
                />
              )}
            </View>

            {/* Number of Guests */}
            <View>
              <Label>Số lượng khách *</Label>
              <View className="flex-row items-center mt-2">
                <Users size={16} className="text-muted-foreground mr-2" />
                <Select 
                  value={formData.numberOfGuests} 
                  onValueChange={(value) => setFormData({ ...formData, numberOfGuests: value })}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Chọn số khách" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                        <SelectItem 
                          key={num} 
                          label={`${num} người`} 
                          value={num.toString()} 
                        />
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </View>
            </View>

            {/* Available Tables Info */}
            {formData.restaurantId && !loadingTables && (
              <View className="mt-2 p-3 bg-muted rounded-md">
                <View className="flex-row items-center">
                  {tables.length > 0 ? (
                    <>
                      <CheckCircle size={16} className="text-green-600 mr-2" />
                      <Text className="text-sm text-green-600">
                        Có {tables.length} bàn trống
                      </Text>
                    </>
                  ) : (
                    <>
                      <AlertCircle size={16} className="text-destructive mr-2" />
                      <Text className="text-sm text-destructive">
                        Không có bàn trống
                      </Text>
                    </>
                  )}
                </View>
              </View>
            )}
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle>Thông tin liên hệ</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <View>
              <Label>Họ tên</Label>
              <Input
                placeholder="Nhập họ tên"
                value={formData.customerName}
                onChangeText={(text) => setFormData({ ...formData, customerName: text })}
                className="mt-2"
              />
            </View>

            <View>
              <Label>Số điện thoại</Label>
              <Input
                placeholder="Nhập số điện thoại"
                value={formData.customerPhone}
                onChangeText={(text) => setFormData({ ...formData, customerPhone: text })}
                keyboardType="phone-pad"
                className="mt-2"
              />
            </View>

            <View>
              <Label>Email</Label>
              <Input
                placeholder="Nhập email"
                value={formData.customerEmail}
                onChangeText={(text) => setFormData({ ...formData, customerEmail: text })}
                keyboardType="email-address"
                autoCapitalize="none"
                className="mt-2"
              />
            </View>
          </CardContent>
        </Card>

        {/* Special Requests */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex-row items-center">
              <FileText size={18} className="mr-2" />
              Yêu cầu đặc biệt
            </CardTitle>
            <CardDescription>
              Ghi chú về dị ứng thực phẩm, sở thích chỗ ngồi, v.v.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Nhập yêu cầu đặc biệt..."
              value={formData.specialRequests}
              onChangeText={(text) => setFormData({ ...formData, specialRequests: text })}
              className="min-h-[100px]"
            />
          </CardContent>
        </Card>

        {/* Submit Button */}
        <Button 
          onPress={handleSubmit} 
          disabled={creating || !formData.restaurantId || tables.length === 0}
          className="mb-6"
        >
          {creating ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text>Xác nhận đặt bàn</Text>
          )}
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}
