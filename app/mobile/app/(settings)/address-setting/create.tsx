import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { ArrowLeft } from 'lucide-react-native';
import { AddressForm, AddressFormValues } from '@/components/form/mock/user';
import { useCreateAddressMutation } from '@/state/api';
import { useUser } from '@/hooks/use-user';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import { HeaderBack } from '@/components/layout/header';

export default function CreateAddress() {
  const router = useRouter();
  const { user } = useUser();
  const [createAddress, { isLoading }] = useCreateAddressMutation();
  const alertDialog = useAlertDialog();

  const handleSubmit = async (data: AddressFormValues) => {
    if (!user?.id) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: 'Không tìm thấy thông tin người dùng',
      });
      return;
    }

    try {
      await createAddress({ ...data, userId: user.id }).unwrap();
      router.back();
    } catch (error) {
      console.error('Failed to create address:', error);
      alertDialog.showAlert({
        title: 'Lỗi',
        description: 'Không thể tạo địa chỉ mới',
      });
    }
  };

  return (
    <View className="flex-1 bg-background">
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
      <HeaderBack title="Thêm địa chỉ" />

      <AddressForm
        onSubmit={handleSubmit}
        submitLabel={isLoading ? 'Đang lưu...' : 'Lưu địa chỉ'}
      />
    </View>
  );
}
