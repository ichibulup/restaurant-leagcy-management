import React, { useState } from 'react';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { appGlobal } from '@/constants/constants';
import {
  useCapturePaypalOrderMutation,
  useCreatePaypalOrderMutation,
} from '@/state/api';

WebBrowser.maybeCompleteAuthSession();

type PaypalCheckoutPayload = {
  amount: number;
  currency: string;
  returnUrl?: string;
  cancelUrl?: string;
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

type ButtonPaypalCheckoutProps = {
  amount: number;
  currency?: string;
  label?: string;
  processingLabel?: string;
  className?: string;
  disabled?: boolean;
  orderInfo?: Partial<PaypalCheckoutPayload>;
  onBeforePay?: () => boolean;
  onSuccess?: () => void;
  onError?: (message: string) => void;
};

const parseQueryValue = (value: unknown) => {
  if (Array.isArray(value)) return value[0];
  return typeof value === 'string' ? value : null;
};

const isCancelRedirect = (url: string) => {
  const parsed = Linking.parse(url);
  const cancel = parseQueryValue(parsed.queryParams?.cancel);
  if (cancel === '1' || cancel === 'true') return true;
  return parsed.path?.includes('paypal-cancel') ?? false;
};

export function ButtonPaypalCheckout({
  amount,
  currency = appGlobal.currency,
  label = 'PayPal',
  processingLabel = 'Processing...',
  className,
  disabled,
  orderInfo,
  onBeforePay,
  onSuccess,
  onError,
}: ButtonPaypalCheckoutProps) {
  const [createPaypalOrder] = useCreatePaypalOrderMutation();
  const [capturePaypalOrder] = useCapturePaypalOrderMutation();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCheckout = async () => {
    if (disabled || isProcessing) return;
    if (onBeforePay && !onBeforePay()) return;
    if (!Number.isFinite(amount) || amount <= 0) {
      onError?.('Số tiền không hợp lệ.');
      return;
    }

    setIsProcessing(true);
    try {
      const returnUrl = orderInfo?.returnUrl ?? Linking.createURL('paypal-redirect');
      const cancelUrl = orderInfo?.cancelUrl ?? `${returnUrl}?cancel=1`;

      const payload: PaypalCheckoutPayload = {
        ...orderInfo,
        amount: Number(amount),
        currency,
        returnUrl,
        cancelUrl,
      };

      const createResult = await createPaypalOrder(payload).unwrap();
      const approvalUrl = createResult?.approvalUrl;
      const orderId = createResult?.orderId;

      if (!approvalUrl || !orderId) {
        throw new Error('Không thể khởi tạo thanh toán PayPal.');
      }

      const authResult = await WebBrowser.openAuthSessionAsync(approvalUrl, returnUrl);

      if (authResult.type !== 'success' || !authResult.url) {
        throw new Error('Đã hủy thanh toán.');
      }

      if (isCancelRedirect(authResult.url)) {
        throw new Error('Đã hủy thanh toán.');
      }

      await capturePaypalOrder({ orderId }).unwrap();
      onSuccess?.();
    } catch (error: any) {
      const message =
        error?.data?.message || error?.message || 'Thanh toán thất bại. Vui lòng thử lại.';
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
