import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Text } from '@/components/ui/text';
import { HeaderBack } from '@/components/layout/header';
import { ReservationForm } from '@/components/form/mock/restaurant';
import { ArrowLeft } from 'lucide-react-native';

export default function NewReservationScreen() {
  const router = useRouter();

  const handleSuccess = () => {
    router.back();
  };

  return (
    <>
      <HeaderBack title="Đặt bàn mới"/>
      <ReservationForm
        onSuccess={handleSuccess}
        onCancel={() => router.back()}
        minHoursAhead={1}
        maxDaysAhead={7}
      />
    </>
  );
}
