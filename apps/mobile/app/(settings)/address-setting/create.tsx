import React from 'react';
import { View, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { ArrowLeft } from 'lucide-react-native';
import { AddressForm } from '@/components/form/address-form';
import { useCreateAddressMutation, useGetMeQuery } from '@/state/api';

export default function CreateAddress() {
  const router = useRouter();
  const { data: user } = useGetMeQuery();
  const [createAddress, { isLoading }] = useCreateAddressMutation();

  const handleSubmit = async (data: any) => {
    if (!user?.id) {
      Alert.alert('Lỗi', 'Không tìm thấy thông tin người dùng');
      return;
    }

    try {
      await createAddress({ ...data, userId: user.id }).unwrap();
      router.back();
    } catch (error) {
      console.error('Failed to create address:', error);
      Alert.alert('Lỗi', 'Không thể tạo địa chỉ mới');
    }
  };

  return (
    <View className="flex-1 bg-background">
      <View className="pt-16 pb-4 px-4 border-b border-border bg-background">
        <View className="flex-row items-center gap-3">
          <Button
            onPress={() => router.back()}
            size="icon"
            variant="ghost"
            className="rounded-full p-4"
          >
            <Icon as={ArrowLeft} size={24} />
          </Button>
          <Text className="text-xl font-semibold text-foreground">
            Thêm địa chỉ mới
          </Text>
        </View>
      </View>

      <AddressForm onSubmit={handleSubmit} submitLabel={isLoading ? "Đang lưu..." : "Lưu địa chỉ"} />
    </View>
  );
}
