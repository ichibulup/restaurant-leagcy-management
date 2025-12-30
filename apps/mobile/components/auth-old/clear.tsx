import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import Linking from 'expo-linking';
import { useStripe } from '@stripe/stripe-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthContext } from '@/hooks/use-auth-context';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import axios from 'axios';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Icon } from '@/components/ui/icon';
import { LogOut } from 'lucide-react-native';
import Stripe from 'stripe';
import { useUser } from '@/hooks/use-user';
import { appGlobal } from '@/constants/constants';

export function ButtonCheckout() {
  const { user } = useUser();

  const { initPaymentSheet, presentPaymentSheet, confirmPaymentSheetPayment } = useStripe();
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [alert, setAlert] = useState({
    title: "Thanh toán thông báo",
    description: "Nội dung.",
  });

  const [customerKeyType, setCustomerKeyType] = useState<string>('legacy_ephemeral_key');

  const apiUrl = process.env.EXPO_PUBLIC_API_SOCKET_URL;

  const fetchPaymentSheetParams = async () => {
    const response = await axios.post(
      `${apiUrl}/wallet/stripe`,
      {
        amount: 1099000,
        currency: appGlobal.currency,
        // customer: user?.id,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
    const { paymentIntent, ephemeralKey, customer } = await response.data;

    return {
      paymentIntent,
      ephemeralKey,
      customer,
    };
  };

  const initializePaymentSheet = async () => {
    const { paymentIntent, ephemeralKey, customer } = await fetchPaymentSheetParams();

    const { error } = await initPaymentSheet({
      merchantDisplayName: 'Gorth Inc.',
      customFlow: true,
      customerId: customer,
      customerEphemeralKeySecret: ephemeralKey,
      paymentIntentClientSecret: paymentIntent,
      // Set `allowsDelayedPaymentMethods` to true if your business can handle payment
      //methods that complete payment after a delay, like SEPA Debit and Sofort.
      allowsDelayedPaymentMethods: true,
      defaultBillingDetails: {
        name: user?.fullName!,
        email: user?.email!,
      },
      returnURL: 'mobile://stripe-redirect',
      // returnURL: Linking.createURL("stripe-redirect"),
      style: 'alwaysDark',
    });
    if (!error) {
      setIsLoading(true);
    }
  };

  const openPaymentSheet = async () => {
    const { error } = await presentPaymentSheet();

    setIsOpen(true);

    if (error) {
      setAlert({
        title: 'Lỗi',
        description:
          'Thanh toán thất bại! Vui lòng thử lại sau.',
        // description: `${error.message}`,
      });
      // Alert.alert(`Error code: ${error.code}`, error.message);
    } else {
      setAlert({
        title: 'Thành công',
        description:
          'Thanh toán thành công! Vui lòng tiếp tục.',
      });
      // Alert.alert('Success', 'Your order is confirmed!');
    }
  };

  useEffect(() => {
    initializePaymentSheet();
  }, []);

  return (
    <>
      <View>
        <Button variant="default" disabled={!isLoading} onPress={openPaymentSheet}>
          <Text>Checkout</Text>
        </Button>
        <Button variant="outline" onPress={() => setIsOpen(true)}>
          <Text>Open</Text>
        </Button>
      </View>
      <AlertDialog className="" open={isOpen}>
        <AlertDialogContent
          className="min-w-full" // self-center
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{alert.title}</AlertDialogTitle>
            <AlertDialogDescription>{alert.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row gap-4">
            <AlertDialogCancel
              className="flex-1 text-center"
              onPress={() => {
                setIsOpen(false);
                setAlert({
                  title: 'Thông báo',
                  description: 'Nội dung!',
                });
              }}>
              <Text className="">Đóng</Text>
            </AlertDialogCancel>
            {/*<AlertDialogAction className="flex-1 text-center" onPress={openPaymentSheet}>*/}
            {/*  <Text>Xác nhận</Text>*/}
            {/*</AlertDialogAction>*/}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function ButtonClear() {
  const clearAllData = async () => {
    try {
      await AsyncStorage.clear();
      console.log('Đã xóa sạch bộ nhớ tạm.');
    } catch (e) {
      console.error('Lỗi khi xóa dữ liệu:', e);
    }
  };

  return (
    <Button onPress={clearAllData}>
      <Text>Clear Store</Text>
    </Button>
  )
}

export function ButtonReset() {
  const { user } = useAuthContext();
  // const apiUrl = process.env.EXPO_PUBLIC_API_CALLBACK_URL;
  const apiUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

  const resetAllData = async () => {
    try {
      const result = await axios.post(`${apiUrl}/user/reset/${user?.id}`, {});
      console.log('✅ Reset success');
    } catch (e) {
      console.error('❌ Failed to reset logout:', e);
    }
  };

  return (
    <Button onPress={resetAllData}>
      <Text>Reset Meta Data</Text>
    </Button>
  );
}

export function ButtonSync() {
  // const apiUrl = process.env.EXPO_PUBLIC_API_CALLBACK_URL;
  const apiUrl = process.env.EXPO_PUBLIC_API_SELF_URL;

  const syncAllData = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (session?.access_token) {
      try {
        await axios.post(
          `${apiUrl}/api/auth/demo`,
          {},
          {
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
            withCredentials: true,
          }
        );
        console.log('✅ Logout synced to backend');
      } catch (error) {
        console.error('❌ Failed to sync logout:', error);
      }
    }
  };

  return (
    <Button onPress={syncAllData}>
      <Text>Sync Meta Data</Text>
    </Button>
  );
}
