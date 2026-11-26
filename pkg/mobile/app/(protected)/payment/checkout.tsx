import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useStripe } from '@stripe/stripe-react-native';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import axios from 'axios';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/element/confirm-dialog';
import { Icon } from '@/components/ui/icon';
import { LogOut } from 'lucide-react-native';
import Stripe from 'stripe';

export default function CheckoutScreen() {
  // const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [isLoading, setIsLoading] = useState(false);

  const apiUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

  const fetchPaymentSheetParams = async () => {
    const response = await axios.post(`${apiUrl}/wallet/stripe`, {
      // method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    const { paymentIntent, ephemeralKey, customer } = await response.data();

    return {
      paymentIntent,
      ephemeralKey,
      customer,
    };
  };

  const initializePaymentSheet = async () => {
    const { paymentIntent, ephemeralKey, customer } = await fetchPaymentSheetParams();

    const { error } = await initPaymentSheet({
      merchantDisplayName: 'Example, Inc.',
      customerId: customer,
      customerEphemeralKeySecret: ephemeralKey,
      paymentIntentClientSecret: paymentIntent,
      // Set `allowsDelayedPaymentMethods` to true if your business can handle payment
      //methods that complete payment after a delay, like SEPA Debit and Sofort.
      allowsDelayedPaymentMethods: true,
      defaultBillingDetails: {
        name: 'Jane Doe',
      },
    });
    if (!error) {
      setIsLoading(true);
    }
  };

  const openPaymentSheet = async () => {
    const { error } = await presentPaymentSheet();

    if (error) {
      // Alert.alert(`Error code: ${error.code}`, error.message);
    } else {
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
      </View>
      <AlertDialog className="pb-8">
        <AlertDialogTrigger asChild>
          <Button
            // onPress={handleSignOut}
            disabled={isLoading}
            variant="default"
            className="flex items-center justify-center">
            <Icon as={LogOut} size={16} className="text-background" />
            <Text className="">Đăng xuất</Text>
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent className="">
          <AlertDialogHeader>
            <AlertDialogTitle>Đăng xuất?</AlertDialogTitle>
            <AlertDialogDescription>
              Đăng xuất sẽ kết thúc phiên làm việc hiện tại của bạn.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-row gap-4">
            <AlertDialogCancel className="flex-1 text-center">
              <Text className="">Huỷ</Text>
            </AlertDialogCancel>
            <AlertDialogAction className="flex-1 text-center" onPress={openPaymentSheet}>
              <Text>Xác nhận</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
