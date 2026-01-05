import React from 'react';
import { View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { ArrowLeft, MapPin, Trash2 } from 'lucide-react-native';
import { AddressForm, AddressFormValues } from '@/components/form/mock/user';
import { useGetAddressByIdQuery, useUpdateAddressMutation, useDeleteAddressMutation } from '@/state/api';
import { Blank, Indicator } from '@/components/layout/indicator';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import { unwrapApiData } from '@/lib/utils/formatters';
import type { Address } from '@/constants/interfaces';

export default function EditAddress() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  
  const { data: addressData, isLoading, error } = useGetAddressByIdQuery(id!, {
    skip: !id,
  });
  const address = React.useMemo(
    () => unwrapApiData<Address>(addressData),
    [addressData]
  );
  
  const [updateAddress, { isLoading: isUpdating }] = useUpdateAddressMutation();
  const [deleteAddress, { isLoading: isDeleting }] = useDeleteAddressMutation();
  const alertDialog = useAlertDialog();

  const handleSubmit = async (data: AddressFormValues) => {
    try {
      await updateAddress({ id: id!, ...data }).unwrap();
      router.back();
    } catch (error) {
      console.error('Failed to update address:', error);
      alertDialog.showAlert({
        title: 'Lỗi',
        description: 'Không thể cập nhật địa chỉ',
      });
    }
  };

  const handleDelete = () => {
    alertDialog.showAlert({
      title: 'Xóa địa chỉ',
      description: 'Bạn có chắc chắn muốn xóa địa chỉ này không?',
      actions: [
        { label: 'Hủy', isCancel: true },
        {
          label: 'Xóa',
          variant: 'destructive',
          onPress: async () => {
            try {
              await deleteAddress(id!).unwrap();
              router.back();
            } catch (error) {
              console.error('Failed to delete address:', error);
              alertDialog.showAlert({
                title: 'Lỗi',
                description: 'Không thể xóa địa chỉ',
              });
            }
          },
        },
      ],
    });
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-background">
        <Indicator />
      </View>
    );
  }

  if (error || !address) {
    return (
      <View className="flex-1 bg-background p-4">
        <View className="flex-1">
          <Blank
            icon={MapPin}
            title="Không tìm thấy địa chỉ"
            description="Địa chỉ này không tồn tại hoặc đã bị xóa."
          />
        </View>
        <Button onPress={() => router.back()} variant="outline">
          <Text>Quay lại</Text>
        </Button>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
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
