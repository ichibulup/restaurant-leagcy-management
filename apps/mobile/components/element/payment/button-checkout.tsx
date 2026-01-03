import React, { useState } from 'react';
import { useStripe } from '@stripe/stripe-react-native';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useCreateStripePaymentSheetMutation } from '@/state/api';
import { useUser } from '@/hooks/use-user';
import { appGlobal } from '@/constants/constants';

type StripeCheckoutPayload = {
  amount: number;
  currency: string;
  orderId?: string;
  orderCode?: string;
  orderType?: string;
  customerId?: string;
  restaurantId?: string;
  addressId?: string;
  notes?: string;
  discountCode?: string;
  subtotal?: number;
  tax?: number;
  deliveryFee?: number;
  discount?: number;
  total?: number;
};

type ButtonCheckoutProps = {
  amount: number;
  currency?: string;
  label?: string;
  processingLabel?: string;
  className?: string;
  disabled?: boolean;
  orderInfo?: Partial<StripeCheckoutPayload>;
  onBeforePay?: () => boolean;
  onSuccess?: () => void;
  onError?: (message: string) => void;
};

export function ButtonCheckout({
  amount,
  currency = appGlobal.currency,
  label = 'Checkout',
  processingLabel = 'Processing...',
  className,
  disabled,
  orderInfo,
  onBeforePay,
  onSuccess,
  onError,
}: ButtonCheckoutProps) {
  const { user } = useUser();
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [createStripePaymentSheet] = useCreateStripePaymentSheetMutation();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCheckout = async () => {
    if (disabled || isProcessing) return;
    if (onBeforePay && !onBeforePay()) return;

    setIsProcessing(true);
    try {
      const payload: StripeCheckoutPayload = {
        ...orderInfo,
        amount: Math.round(amount),
        currency,
      };

      const response = await createStripePaymentSheet(payload).unwrap();
      const paymentIntent = response?.paymentIntent;
      const customerSessionClientSecret = response?.customerSessionClientSecret;
      const customer = response?.customer;

      if (!paymentIntent || !customerSessionClientSecret || !customer) {
        throw new Error('Unable to initialize payment session.');
      }

      const { error: initError } = await initPaymentSheet({
        merchantDisplayName: 'Gorth Inc.',
        customerId: customer,
        customerSessionClientSecret,
        paymentIntentClientSecret: paymentIntent,
        allowsDelayedPaymentMethods: true,
        defaultBillingDetails: {
          name: user?.fullName ?? undefined,
          email: user?.email ?? undefined,
        },
        returnURL: 'mobile://stripe-redirect',
        style: 'alwaysDark',
      });

      if (initError) {
        throw new Error(initError.message);
      }

      const { error: presentError } = await presentPaymentSheet();
      if (presentError) {
        throw new Error(presentError.message);
      }

      onSuccess?.();
    } catch (error: any) {
      const message =
        error?.data?.message || error?.message || 'Payment failed. Please try again.';
      onError?.(message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Button
      variant="default"
      className={className}
      disabled={disabled || isProcessing}
      onPress={handleCheckout}
    >
      <Text>{isProcessing ? processingLabel : label}</Text>
    </Button>
  );
}
