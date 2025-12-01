import React from 'react';
import { View, ActivityIndicator, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { ArrowLeft, Trash2 } from 'lucide-react-native';
import { AddressForm } from '@/components/form/address-form';
import { useGetAddressByIdQuery, useUpdateAddressMutation, useDeleteAddressMutation } from '@/state/api';

export default function EditAddress() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  
  const { data: address, isLoading, error } = useGetAddressByIdQuery(id!, {
    skip: !id,
  });
  
  const [updateAddress, { isLoading: isUpdating }] = useUpdateAddressMutation();
  const [deleteAddress, { isLoading: isDeleting }] = useDeleteAddressMutation();

  const handleSubmit = async (data: any) => {
    try {
      await updateAddress({ id: id!, ...data }).unwrap();
      router.back();
    } catch (error) {
      console.error('Failed to update address:', error);
      Alert.alert('Lỗi', 'Không thể cập nhật địa chỉ');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Xóa địa chỉ',
      'Bạn có chắc chắn muốn xóa địa chỉ này không?',
      [
        {
          text: 'Hủy',
          style: 'cancel',
        },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAddress(id!).unwrap();
              router.back();
            } catch (error) {
              console.error('Failed to delete address:', error);
              Alert.alert('Lỗi', 'Không thể xóa địa chỉ');
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" className="text-primary" />
      </View>
    );
  }

  if (error || !address) {
    return (
      <View className="flex-1 bg-background items-center justify-center p-4">
        <Text className="text-foreground text-center mb-4">Không tìm thấy địa chỉ</Text>
        <Button onPress={() => router.back()} variant="outline">
          <Text>Quay lại</Text>
        </Button>
      </View>
    );
  }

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
          <View className="flex-1 justify-center items-center">
            <Text className="text-xl font-semibold text-foreground">
              Sửa địa chỉ
            </Text>
          </View>
          <Button
            onPress={handleDelete}
            size="icon"
            variant="ghost"
            className="rounded-full p-4"
            disabled={isDeleting}
          >
            <Icon as={Trash2} size={24} className="text-destructive" />
          </Button>
        </View>
      </View>

      <AddressForm 
        initialValues={address} 
        onSubmit={handleSubmit} 
        submitLabel={isUpdating ? "Đang lưu..." : "Lưu thay đổi"} 
      />
    </View>
  );
}
