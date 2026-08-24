import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CheckCircle, XCircle } from 'lucide-react-native';
import * as Location from 'expo-location';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Indicator } from '@/components/layout/indicator';
import { useCart } from '@/hooks/use-cart';
import { useUser } from '@/hooks/use-user';
import {
  useCreateDeliveryMutation,
  useCreateOrderItemMutation,
  useCreateOrderMutation,
  useCreatePaymentMutation,
  useGetAddressByIdQuery,
  useGetCartByIdQuery,
  useGetOrderByIdQuery,
  useGetMyReservationsQuery,
} from '@/state/api';
import {
  Address,
  Cart,
  Order,
  OrderType,
  PaymentMethod,
  PaymentStatus,
  Reservation,
} from '@/lib/interfaces';
import {
  coerceNumber,
  formatCurrency,
  isCheckedInReservation,
  toNumberValue,
  unwrapApiData,
} from '@/lib/utils/formatters';
import { getPaymentMethodLabel, normalizeOrderType } from '@/lib/utils/renderers';

type ReservationRecord = Partial<Reservation> & {
  restaurant?: { id?: string | null } | null;
};

type CartRecord = Partial<Cart> & {
  restaurant?: { id?: string | null } | null;
};

export default function PaymentSuccessScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useUser();
  const userId = user?.id;
  const createdOnce = useRef(false);
  const totalSnapshot = useRef<number | null>(null);

  const orderTypeParam = Array.isArray(params.orderType) ? params.orderType[0] : params.orderType;
  const orderType = normalizeOrderType(orderTypeParam) ?? OrderType.delivery;

  const orderIdParam = Array.isArray(params.orderId) ? params.orderId[0] : params.orderId;
  const existingOrderId =
    typeof orderIdParam === 'string' && orderIdParam ? orderIdParam : null;
  const isExistingOrderFlow = Boolean(existingOrderId);

  const selectedParam = Array.isArray(params.selected) ? params.selected.join(',') : params.selected;
  const selectedIds = useMemo(() => {
    if (typeof selectedParam !== 'string' || !selectedParam) return [];
    return selectedParam
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);
  }, [selectedParam]);

  const paymentMethodParam = Array.isArray(params.paymentMethod)
    ? params.paymentMethod[0]
    : params.paymentMethod;
  const resolvedPaymentMethod = Object.values(PaymentMethod).includes(
    paymentMethodParam as PaymentMethod
  )
    ? (paymentMethodParam as PaymentMethod)
    : PaymentMethod.cash;

  const addressIdParam = Array.isArray(params.addressId) ? params.addressId[0] : params.addressId;
  const addressId = typeof addressIdParam === 'string' && addressIdParam ? addressIdParam : null;

  const addressLabelParam = Array.isArray(params.addressLabel)
    ? params.addressLabel[0]
    : params.addressLabel;
  const addressLabel = typeof addressLabelParam === 'string' ? addressLabelParam : '';

  const notesParam = Array.isArray(params.notes) ? params.notes[0] : params.notes;
  const notes = typeof notesParam === 'string' ? notesParam : '';

  const discountCodeParam = Array.isArray(params.discountCode)
    ? params.discountCode[0]
    : params.discountCode;
  const discountCode = typeof discountCodeParam === 'string' ? discountCodeParam : '';

  const currencyParam = Array.isArray(params.currency) ? params.currency[0] : params.currency;
  const currency = typeof currencyParam === 'string' && currencyParam ? currencyParam : 'VND';

  const parseNumberParam = (value: unknown) => {
    const raw = Array.isArray(value) ? value[0] : value;
    if (typeof raw !== 'string' || raw.trim() === '') return null;
    const numeric = Number(raw);
    return Number.isFinite(numeric) ? numeric : null;
  };

  const subtotalOverride = parseNumberParam(params.subtotal);
  const taxOverride = parseNumberParam(params.tax);
  const deliveryFeeOverride = parseNumberParam(params.deliveryFee);
  const discountOverride = parseNumberParam(params.discount);
  const totalOverride = parseNumberParam(params.total);

  const { cartId, items: cartItems, isLoading: cartLoading, removeItem } = useCart(userId);
  const { data: cartData } = useGetCartByIdQuery(cartId ?? '', { skip: !cartId });
  const { data: addressData } = useGetAddressByIdQuery(addressId ?? '', { skip: !addressId });
  const { data: reservationsData } = useGetMyReservationsQuery(undefined, { skip: !userId });
  const [createOrder] = useCreateOrderMutation();
  const [createOrderItem] = useCreateOrderItemMutation();
  const [createDelivery] = useCreateDeliveryMutation();
  const [createPayment] = useCreatePaymentMutation();
  const { data: orderData, isLoading: orderLoading } = useGetOrderByIdQuery(
    existingOrderId ?? '',
    { skip: !existingOrderId }
  );

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [order, setOrder] = useState<Order | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedItems = useMemo(() => {
    if (selectedIds.length === 0) return cartItems;
    const selectedSet = new Set(selectedIds);
    return cartItems.filter((item) => selectedSet.has(item.id));
  }, [cartItems, selectedIds]);

  const existingOrder = useMemo(() => {
    if (!orderData) return null;
    const unwrapped = unwrapApiData<Order>(orderData);
    return (unwrapped ?? (orderData as Order)) ?? null;
  }, [orderData]);

  const selectedAddress = useMemo(() => {
    if (!addressData) return null;
    const unwrapped = unwrapApiData<Address>(addressData);
    return (unwrapped ?? (addressData as Address)) ?? null;
  }, [addressData]);

  const reservations = useMemo<ReservationRecord[]>(() => {
    if (Array.isArray(reservationsData)) return reservationsData as ReservationRecord[];
    if (Array.isArray((reservationsData as ReservationRecord)?.data)) {
      return (reservationsData as ReservationRecord).data as ReservationRecord[];
    }
    if (Array.isArray((reservationsData as ReservationRecord)?.items)) {
      return (reservationsData as ReservationRecord).items as ReservationRecord[];
    }
    return [];
  }, [reservationsData]);

  const checkedInReservation = useMemo(
    () => reservations.find((reservation) => isCheckedInReservation(reservation?.status)),
    [reservations]
  );

  const reservationRestaurantId = useMemo(() => {
    if (!checkedInReservation) return null;
    const directId = checkedInReservation?.restaurantId;
    if (typeof directId === 'string' && directId) return directId;
    const nestedId = checkedInReservation?.restaurant?.id;
    if (typeof nestedId === 'string' && nestedId) return nestedId;
    return null;
  }, [checkedInReservation]);

  const cartRestaurantId = useMemo(() => {
    if (!cartData) return null;
    const data = cartData as CartRecord;
    const directId = data?.restaurantId;
    if (typeof directId === 'string' && directId) return directId;
    const nestedId = data?.restaurant?.id;
    if (typeof nestedId === 'string' && nestedId) return nestedId;
    return null;
  }, [cartData]);

  const resolvedRestaurantId =
    orderType === OrderType.delivery
      ? (cartRestaurantId ?? '203a8224-6a7d-4dbf-bc00-1678e39236d2')
      : (reservationRestaurantId ?? cartRestaurantId ?? '203a8224-6a7d-4dbf-bc00-1678e39236d2');

  const cartSubtotal = useMemo(() => {
    return selectedItems.reduce(
      (sum, item) => sum + coerceNumber(item.unitPrice) * item.quantity,
      0
    );
  }, [selectedItems]);

  const taxRate = 0.08;
  const resolvedSubtotal = subtotalOverride ?? cartSubtotal;
  const resolvedTax = taxOverride ?? resolvedSubtotal * taxRate;
  const resolvedDeliveryFee =
    deliveryFeeOverride ??
    (orderType === OrderType.delivery && selectedItems.length > 0 ? 25000 : 0);
  const resolvedDiscount =
    discountOverride ?? (selectedItems.length > 0 && discountCode ? resolvedSubtotal * 0.1 : 0);
  const resolvedTotal =
    totalOverride ?? resolvedSubtotal + resolvedTax + resolvedDeliveryFee - resolvedDiscount;

  useEffect(() => {
    if (createdOnce.current) return;
    if (selectedItems.length === 0) return;
    totalSnapshot.current = resolvedTotal;
  }, [resolvedTotal, selectedItems.length]);
  const displayTotal = order
    ? coerceNumber(order.finalAmount ?? order.totalAmount ?? totalSnapshot.current ?? resolvedTotal)
    : totalSnapshot.current ?? resolvedTotal;
  const paymentMethodLabel =
    orderType === OrderType.dineIn && resolvedPaymentMethod === PaymentMethod.cash
      ? 'Chuyển khoản ngân hàng - tiền mặt'
      : getPaymentMethodLabel(resolvedPaymentMethod, 'PAY');
  const successTitle = isExistingOrderFlow ? 'Thanh toán thành công' : 'Đặt hàng thành công';
  const errorTitle = isExistingOrderFlow ? 'Không thể thanh toán' : 'Không thể đặt hàng';
  const loadingTitle = isExistingOrderFlow ? 'Đang xử lý thanh toán...' : 'Đang đặt hàng...';

  useEffect(() => {
    if (!existingOrderId) return;
    if (!userId) {
      setErrorMessage('Vui lòng đăng nhập để tiếp tục');
      setStatus('error');
      return;
    }
    if (orderLoading) return;
    if (!existingOrder) {
      setErrorMessage('Không tìm thấy đơn hàng');
      setStatus('error');
      return;
    }
    createdOnce.current = true;
    setOrder(existingOrder);
    setStatus('success');
  }, [existingOrder, existingOrderId, orderLoading, userId]);

  useEffect(() => {
    if (createdOnce.current) return;
    if (existingOrderId) return;
    if (!userId) {
      setErrorMessage('Vui lòng đăng nhập để tiếp tục');
      setStatus('error');
      return;
    }
    if (!resolvedRestaurantId) {
      setErrorMessage('Không tìm thấy nhà hàng cho đơn hàng');
      setStatus('error');
      return;
    }
    if (orderType === OrderType.delivery && !addressId) {
      setErrorMessage('Chưa chọn địa chỉ giao hàng');
      setStatus('error');
      return;
    }
    if (selectedItems.length === 0) {
      setErrorMessage('Chưa có món trong giỏ hàng');
      setStatus('error');
      return;
    }

    const submitOrder = async () => {
      try {
        createdOnce.current = true;
        setStatus('loading');

        const orderPayload = {
          customerId: userId,
          restaurantId: resolvedRestaurantId,
          addressId: orderType === OrderType.delivery ? addressId ?? undefined : undefined,
          orderType,
          notes: notes || undefined,
          deliveryNotes: orderType === OrderType.delivery ? notes || undefined : undefined,
          taxAmount: resolvedTax,
          deliveryFee: resolvedDeliveryFee,
          discountAmount: resolvedDiscount,
          totalAmount: resolvedTotal,
          finalAmount: resolvedTotal,
          serviceCharge: 0,
          tipAmount: 0,
        };

        const result = await createOrder(orderPayload).unwrap();
        const createdOrder = unwrapApiData<Order>(result);

        if (!createdOrder?.id) {
          throw new Error('Không thể tạo đơn hàng');
        }

        await Promise.all(
          selectedItems
            .filter((item) => item.menuItemId)
            .map((item) =>
              createOrderItem({
                orderId: createdOrder.id,
                menuItemId: item.menuItemId,
                quantity: item.quantity,
                unitPrice: coerceNumber(item.unitPrice),
                totalPrice: coerceNumber(item.unitPrice) * item.quantity,
                specialInstructions: item.specialInstructions || undefined,
              }).unwrap()
            )
        );

        await createPayment({
          orderId: createdOrder.id,
          amount: resolvedTotal,
          currency,
          method: resolvedPaymentMethod,
          status: PaymentStatus.completed,
          restaurantId: resolvedRestaurantId,
        }).unwrap();

        if (orderType === OrderType.delivery) {
          let destinationLatitude: number | null = toNumberValue(selectedAddress?.latitude);
          let destinationLongitude: number | null = toNumberValue(selectedAddress?.longitude);

          if (destinationLatitude == null || destinationLongitude == null) {
            try {
              const { status } = await Location.requestForegroundPermissionsAsync();
              if (status === 'granted') {
                const currentPosition = await Location.getCurrentPositionAsync({
                  accuracy: Location.Accuracy.Balanced,
                });
                const { latitude, longitude } = currentPosition.coords;
                if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
                  destinationLatitude = latitude;
                  destinationLongitude = longitude;
                }
              }
            } catch (err) {
              console.warn('Failed to resolve delivery destination location:', err);
            }
          }

          await createDelivery({
            orderId: createdOrder.id,
            restaurantId: resolvedRestaurantId,
            deliveryFee: resolvedDeliveryFee,
            notes: notes || undefined,
            ...(destinationLatitude != null && destinationLongitude != null
              ? { destinationLatitude, destinationLongitude }
              : {}),
          }).unwrap();
        }

        for (const item of selectedItems) {
          if (item.menuItemId) {
            await removeItem(item.menuItemId);
          }
        }

        setOrder(createdOrder);
        setStatus('success');
      } catch (error: any) {
        const message = error?.data?.message || error?.message || 'Không thể đặt hàng';
        setErrorMessage(message);
        setStatus('error');
      }
    };

    void submitOrder();
  }, [
    addressId,
    currency,
    createDelivery,
    createOrder,
    createOrderItem,
    createPayment,
    existingOrderId,
    resolvedDeliveryFee,
    resolvedDiscount,
    notes,
    orderType,
    removeItem,
    resolvedRestaurantId,
    selectedAddress,
    selectedItems,
    resolvedTax,
    resolvedTotal,
    userId,
  ]);

  if ((cartLoading && !isExistingOrderFlow) || status === 'loading' || (isExistingOrderFlow && orderLoading)) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <Indicator text={loadingTitle} />
      </SafeAreaView>
    );
  }

  if (status === 'error') {
    return (
      <SafeAreaView className="flex-1 bg-background p-6">
        <View className="flex-1 items-center justify-center gap-3">
          <XCircle size={56} className="text-destructive" />
          <Text className="text-lg font-semibold text-center">{errorTitle}</Text>
          <Text className="text-center text-muted-foreground">
            {errorMessage || 'Vui lòng thử lại sau.'}
          </Text>
        </View>
        <View className="gap-3">
          <Button onPress={() => router.back()} variant="outline">
            <Text>Quay lại</Text>
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background p-6">
      <View className="flex-1 items-center justify-center gap-4">
        <CheckCircle size={64} className="text-primary" />
        <Text className="text-2xl font-bold text-center">{successTitle}</Text>
        {order?.orderCode ? (
          <Text className="text-sm text-muted-foreground">
            Mã đơn hàng: {order.orderCode}
          </Text>
        ) : null}
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Thông tin đơn hàng</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <View className="flex-row justify-between">
              <Text className="text-muted-foreground">Tổng cộng</Text>
              <Text className="font-semibold">
                {formatCurrency({ value: displayTotal, currency })}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted-foreground">Phương thức</Text>
              <Text className="font-semibold">{paymentMethodLabel}</Text>
            </View>
            {orderType === OrderType.delivery && (addressLabel || addressId) ? (
              <View className="flex-row justify-between">
                <Text className="text-muted-foreground">Giao đến</Text>
                <Text className="font-semibold text-right" numberOfLines={2}>
                  {addressLabel || addressId}
                </Text>
              </View>
            ) : null}
          </CardContent>
        </Card>
      </View>
      <View className="gap-3">
        {order?.id ? (
          <Button onPress={() => router.replace(`/(protected)/order/${order.id}` as any)}>
            <Text>Xem đơn hàng</Text>
          </Button>
        ) : null}
        <Button variant="outline" onPress={() => router.replace('/(main)/home' as any)}>
          <Text>Về trang chủ</Text>
        </Button>
      </View>
    </SafeAreaView>
  );
}
