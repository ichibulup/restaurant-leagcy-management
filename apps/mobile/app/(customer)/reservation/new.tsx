import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Text } from '@/components/ui/text';
import { ReservationForm } from '@/components/form/mock/restaurant';
import { ArrowLeft } from 'lucide-react-native';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';

export default function NewReservationScreen() {
  const router = useRouter();
  const alertDialog = useAlertDialog();

  const handleSuccess = () => {
    alertDialog.showAlert({
      title: 'Đặt bàn thành công',
      description: 'Đơn đặt bàn của bạn đã được ghi nhận.',
      actions: [
        {
          label: 'Đóng',
          isCancel: true,
          onPress: () => router.back(),
        },
      ],
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
      <View className="flex-row items-center p-4 border-b border-border">
        <Pressable onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} />
        </Pressable>
        <Text className="text-xl font-bold">Đặt bàn mới</Text>
      </View>
      <ScrollView className="flex-1 p-6">
        <ReservationForm onSuccess={handleSuccess} onCancel={() => router.back()} />
      </ScrollView>
    </SafeAreaView>
  );
}
