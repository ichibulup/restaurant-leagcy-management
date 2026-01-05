import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { HeaderBack } from '@/components/layout/header';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin } from 'lucide-react-native';
import {
  useGetAddressesQuery,
  useGetCartByIdQuery,
  useGetMyOrderQuery,
  useGetMyReservationsQuery,
  useCreateOrderMutation,
  useCreateOrderItemMutation,
  useCreatePaymentMutation,
  useUpdateOrderMutation,
} from '@/state/api';
import { useCart } from '@/hooks/use-cart';
import { useUser } from '@/hooks/use-user';
import {
  Address,
  Order,
  OrderItem,
  OrderStatus,
  OrderType,
  PaymentMethod,
  PaymentStatus,
  Reservation,
  Cart,
} from '@/constants/interfaces';
import {
  coerceNumber,
  formatAddress,
  formatCurrency,
  getArrayData,
  getOrderItemName,
  getOrderItemTotal,
  getOrderItemQuantity,
  getOrderItemUnitPrice,
  isCheckedInReservation,
  unwrapApiData,
} from '@/lib/utils/formatters';
import { Indicator } from '@/components/layout/indicator';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { normalizeOrderStatus, normalizeOrderType } from '@/lib/utils/renderers';
import { ButtonCheckout } from '@/components/element/payment/button-checkout';
import { ButtonPaypalCheckout } from '@/components/element/payment/button-paypal-checkout';
import { appGlobal } from '@/constants/constants';
import { cn } from '@/lib/utils';
import { MenuItemOrder } from '@/components/element/menu';

type OrderRecord = Partial<Order> & {
  type?: string | null;
  order_type?: string | null;
  items?: OrderItemRecord[];
  orderItems?: OrderItemRecord[];
};

type ReservationRecord = Partial<Reservation> & {
  restaurant?: { id?: string | null } | null;
};

type OrderItemRecord = Partial<OrderItem> & {
  menuItem?: { name?: string | null } | null;
  subtotal?: number | string | null;
  total?: number | string | null;
};

type CartRecord = Partial<Cart> & {
  restaurant?: { id?: string | null } | null;
};

type PaymentOption = {
  value: PaymentMethod;
  label: string;
};

export default function PaymentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useUser();
  const userId = user?.id;

  const orderTypeParam = Array.isArray(params.orderType)
    ? params.orderType[0]
    : params.orderType;
  const orderType = normalizeOrderType(orderTypeParam) ?? OrderType.delivery;
  const modeParam = Array.isArray(params.mode) ? params.mode[0] : params.mode;
  const checkoutMode =
    typeof modeParam === 'string' && (modeParam === 'order' || modeParam === 'payment')
      ? modeParam
      : null;
  const selectedParam = Array.isArray(params.selected)
    ? params.selected.join(',')
    : params.selected;

  const selectedIds = useMemo(() => {
    if (typeof selectedParam !== 'string' || !selectedParam) return [];
    return selectedParam
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);
  }, [selectedParam]);

  const {
    cartId,
    items: cartItems,
    isLoading: cartLoading,
    removeItem,
  } = useCart(userId);

  const { data: cartData } = useGetCartByIdQuery(cartId ?? '', { skip: !cartId });
  const { data: reservationsData } = useGetMyReservationsQuery(undefined, { skip: !userId });
  const { data: ordersData, refetch: refetchOrders } = useGetMyOrderQuery(
    userId ? { customerId: userId } : undefined,
    { skip: !userId }
  );
  const { data: addressesData, isLoading: addressesLoading } = useGetAddressesQuery(
    userId ? { userId } : undefined,
    { skip: !userId }
  );

  const [createOrder] = useCreateOrderMutation();
  const [createOrderItem] = useCreateOrderItemMutation();
  const [createPayment] = useCreatePaymentMutation();
  const [updateOrder] = useUpdateOrderMutation();

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [discountCode, setDiscountCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.cash);
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const alertDialog = useAlertDialog();

  const selectedItems = useMemo(() => {
    if (selectedIds.length === 0) return cartItems;
    const selectedSet = new Set(selectedIds);
    return cartItems.filter((item) => selectedSet.has(item.id));
  }, [cartItems, selectedIds]);

  const addresses = useMemo<Address[]>(() => getArrayData<Address>(addressesData), [addressesData]);
  const cartIsEmpty = cartItems.length === 0;
  const isDineInOrderStep =
    orderType === OrderType.dineIn && (checkoutMode === 'order' || (!checkoutMode && !cartIsEmpty));
  const isDineInPaymentStep = orderType === OrderType.dineIn && !isDineInOrderStep;
  const shouldShowPaymentMethod =
    orderType === OrderType.delivery || (orderType === OrderType.dineIn && isDineInPaymentStep);
  const paymentMethodOptions = useMemo<PaymentOption[]>(() => {
    if (orderType === OrderType.dineIn) {
      if (isDineInPaymentStep) {
        return [
          { value: PaymentMethod.cash, label: 'Chuyển khoản ngân hàng - tiền mặt' },
          { value: PaymentMethod.card, label: 'PAY - Thanh toán online' },
          { value: PaymentMethod.paypal, label: 'PayPal - Thanh toán PayPal' },
        ];
      }
      return [{ value: PaymentMethod.cash, label: 'Chuyển khoản ngân hàng - tiền mặt' }];
    }
    return [
      { value: PaymentMethod.cash, label: 'COD - Thanh toán khi nhận hàng' },
      { value: PaymentMethod.card, label: 'PAY - Thanh toán online' },
      { value: PaymentMethod.paypal, label: 'PayPal - Thanh toán PayPal' },
    ];
  }, [isDineInPaymentStep, orderType]);
  const selectedPaymentOption = useMemo(
    () => paymentMethodOptions.find((option) => option.value === paymentMethod),
    [paymentMethod, paymentMethodOptions]
  );
  const paymentMethodLabel = selectedPaymentOption?.label ?? 'Chọn phương thức';

  useEffect(() => {
    if (selectedAddressId || addresses.length === 0) return;
    const defaultAddress = addresses.find((address) => address.isDefault) ?? addresses[0];
    setSelectedAddressId(defaultAddress?.id ?? null);
  }, [addresses, selectedAddressId]);

  useEffect(() => {
    if (paymentMethodOptions.length === 0) return;
    if (!paymentMethodOptions.some((option) => option.value === paymentMethod)) {
      setPaymentMethod(paymentMethodOptions[0].value as PaymentMethod);
    }
  }, [paymentMethodOptions, paymentMethod]);

  const selectedAddress = useMemo(
    () => addresses.find((item) => item.id === selectedAddressId) ?? null,
    [addresses, selectedAddressId]
  );
  const selectedAddressLabel = useMemo(
    () => (selectedAddress ? formatAddress(selectedAddress) ?? '' : ''),
    [selectedAddress]
  );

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

  const checkedInReservation = useMemo(() =>
    reservations.find((reservation) => isCheckedInReservation(reservation?.status)),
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

  const orders = useMemo<OrderRecord[]>(() => {
    if (Array.isArray(ordersData)) return ordersData as OrderRecord[];
    if (Array.isArray((ordersData as OrderRecord)?.data)) return (ordersData as OrderRecord).data as OrderRecord[];
    if (Array.isArray((ordersData as OrderRecord)?.items)) return (ordersData as OrderRecord).items as OrderRecord[];
    return [];
  }, [ordersData]);

  const activeDineInOrder = useMemo(() => {
    return (
      orders.find((order) => {
        const type = normalizeOrderType(order?.orderType ?? order?.type ?? order?.order_type);
        if (type !== OrderType.dineIn) return false;
        const status = normalizeOrderStatus(order?.status as string | undefined);
        return status !== OrderStatus.completed && status !== OrderStatus.cancelled;
      }) ?? null
    );
  }, [orders]);

  const orderedItems = useMemo<OrderItemRecord[]>(() => {
    const items = activeDineInOrder?.items ?? activeDineInOrder?.orderItems ?? [];
    return Array.isArray(items) ? (items as OrderItemRecord[]) : [];
  }, [activeDineInOrder]);

  const orderedItemsTotal = useMemo(() => {
    return orderedItems.reduce((sum, item) => sum + getOrderItemTotal(item), 0);
  }, [orderedItems]);

  const cartSubtotal = useMemo(() => {
    return selectedItems.reduce(
      (sum, item) => sum + coerceNumber(item.unitPrice) * item.quantity,
      0
    );
  }, [selectedItems]);

  const hasCartSelection = selectedItems.length > 0;
  const baseSubtotal = hasCartSelection ? cartSubtotal : orderedItemsTotal;

  const taxRate = 0.08;
  const tax = baseSubtotal * taxRate;
  const deliveryFee = orderType === OrderType.delivery && hasCartSelection ? 25000 : 0;
  const discount = hasCartSelection && discountCode ? baseSubtotal * 0.1 : 0;
  const total = baseSubtotal + tax + deliveryFee - discount;

  const actionLabel = hasCartSelection
    ? orderType === OrderType.dineIn
      ? 'Gọi món'
      : 'Đặt hàng'
    : 'Thanh toán';
  const notesValue = orderType === OrderType.dineIn ? '' : notes;

  const validateCheckout = () => {
    if (!userId) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: 'Vui lòng đăng nhập để tiếp tục',
      });
      return false;
    }

    if (!resolvedRestaurantId) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: 'Không tìm thấy nhà hàng cho đơn hàng',
      });
      return false;
    }

    if (orderType === OrderType.delivery && !selectedAddressId) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: 'Vui lòng chọn địa chỉ giao hàng',
        actions: [
          {
            label: 'Thêm địa chỉ',
            onPress: () => router.push('/(settings)/address-setting' as any),
          },
          { label: 'Đóng', isCancel: true },
        ],
      });
      return false;
    }

    if (orderType === OrderType.dineIn) {
      if (isDineInOrderStep && selectedItems.length === 0) {
        alertDialog.showAlert({
          title: 'Thông báo',
          description: 'Vui lòng chọn món để gọi món.',
        });
        return false;
      }

      if (isDineInPaymentStep && orderedItems.length === 0) {
        alertDialog.showAlert({
          title: 'Thông báo',
          description: 'Chưa có món để thanh toán',
        });
        return false;
      }
      return true;
    }

    if (selectedItems.length === 0) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: 'Món trong giỏ hàng không hợp lệ',
      });
      return false;
    }

    return true;
  };

  const buildPaymentParams = (method: PaymentMethod) => ({
    orderType,
    selected: selectedIds.join(','),
    addressId: selectedAddressId ?? '',
    addressLabel: selectedAddressLabel,
    notes: notesValue,
    discountCode,
    paymentMethod: method,
    subtotal: String(baseSubtotal),
    tax: String(tax),
    deliveryFee: String(deliveryFee),
    discount: String(discount),
    total: String(total),
    currency: appGlobal.currency,
  });

  const navigateToSuccess = (method: PaymentMethod, orderId?: string | null) => {
    router.push({
      pathname: '/(protected)/payment/success',
      params: {
        ...buildPaymentParams(method),
        ...(orderId ? { orderId } : {}),
      },
    } as any);
  };

  const handleDineInOrder = async (): Promise<void> => {
    if (isSubmitting) return;
    if (!validateCheckout()) return;
    if (!userId) return;

    setIsSubmitting(true);
    try {
      const orderSubtotal = cartSubtotal;
      const orderTax = orderSubtotal * taxRate;
      const orderTotal = orderSubtotal + orderTax;
      let orderId = activeDineInOrder?.id ?? null;

      if (!orderId) {
        const created = await createOrder({
          customerId: userId,
          restaurantId: resolvedRestaurantId ?? undefined,
          orderType: OrderType.dineIn,
          notes: notesValue || undefined,
          taxAmount: orderTax,
          deliveryFee: 0,
          discountAmount: 0,
          totalAmount: orderTotal,
          finalAmount: orderTotal,
          serviceCharge: 0,
          tipAmount: 0,
        }).unwrap();

        const orderRecord = unwrapApiData<Order>(created);
        orderId = orderRecord?.id ?? null;
      }

      if (!orderId) {
        throw new Error('Không thể tạo đơn đặt món');
      }

      await Promise.all(
        selectedItems
          .filter((item) => item.menuItemId)
          .map((item) =>
            createOrderItem({
              orderId,
              menuItemId: item.menuItemId,
              quantity: item.quantity,
              unitPrice: coerceNumber(item.unitPrice),
              totalPrice: coerceNumber(item.unitPrice) * item.quantity,
              specialInstructions: item.specialInstructions || undefined,
            }).unwrap()
          )
      );

      const nextSubtotal = orderedItemsTotal + cartSubtotal;
      const nextTax = nextSubtotal * taxRate;
      const nextTotal = nextSubtotal + nextTax;

      await updateOrder({
        id: orderId,
        taxAmount: nextTax,
        totalAmount: nextTotal,
        finalAmount: nextTotal,
        deliveryFee: 0,
        discountAmount: 0,
      }).unwrap();

      for (const item of selectedItems) {
        if (item.menuItemId) {
          await removeItem(item.menuItemId);
        }
      }

      await refetchOrders();

      alertDialog.showAlert({
        title: 'Đã gọi món',
        description: 'Món ăn đã được gửi tới bếp.',
        actions: [
          {
            label: 'Đóng',
            isCancel: true,
            onPress: () => router.back(),
          },
        ],
      });
    } catch (error: any) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: error?.data?.message || error?.message || 'Không thể gọi món',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDineInPayment = async (
    methodOverride?: PaymentMethod
  ): Promise<string | null> => {
    if (isSubmitting) return null;
    if (!validateCheckout()) return null;

    const orderId = activeDineInOrder?.id;
    if (!orderId) {
      alertDialog.showAlert({
        title: 'Thông báo',
        description: 'Không tìm thấy đơn đặt món để thanh toán.',
      });
      return null;
    }

    setIsSubmitting(true);
    try {
      const resolvedMethod = methodOverride ?? paymentMethod;
      await createPayment({
        orderId,
        amount: total,
        currency: appGlobal.currency,
        method: resolvedMethod,
        status: PaymentStatus.completed,
        restaurantId: resolvedRestaurantId ?? undefined,
      }).unwrap();

      await updateOrder({
        id: orderId,
        status: OrderStatus.completed,
        taxAmount: tax,
        totalAmount: total,
        finalAmount: total,
        deliveryFee: 0,
        discountAmount: discount,
      }).unwrap();
      await refetchOrders();
      return orderId;
    } catch (error: any) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: error?.data?.message || error?.message || 'Không thể thanh toán',
      });
    } finally {
      setIsSubmitting(false);
    }
    return null;
  };

  const handleSubmit = async () => {
    if (orderType === OrderType.dineIn) {
      if (isDineInOrderStep) {
        await handleDineInOrder();
        return;
      }
      const orderId = await handleDineInPayment();
      if (orderId) {
        navigateToSuccess(paymentMethod, orderId);
      }
      return;
    }

    if (!validateCheckout()) return;
    navigateToSuccess(paymentMethod);
  };

  const isActionDisabled = isSubmitting
    ? true
    : orderType === OrderType.dineIn
      ? isDineInOrderStep
        ? selectedItems.length === 0
        : orderedItems.length === 0
      : selectedItems.length === 0;
  const allowOnlinePayment =
    orderType === OrderType.delivery || (orderType === OrderType.dineIn && isDineInPaymentStep);
  const isStripePayment = allowOnlinePayment && paymentMethod === PaymentMethod.card;
  const isPaypalPayment = allowOnlinePayment && paymentMethod === PaymentMethod.paypal;

  const orderInfo = {
    orderType,
    customerId: userId ?? undefined,
    restaurantId: resolvedRestaurantId ?? undefined,
    addressId: selectedAddressId ?? undefined,
    notes: notesValue || undefined,
    discountCode: discountCode || undefined,
    subtotal: baseSubtotal,
    tax,
    deliveryFee,
    discount,
    total,
  };
  const paypalOrderInfo = {
    ...orderInfo,
    locale: appGlobal.locales,
  };

  if (cartLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <Indicator text="Đang tải thông tin..." />
      </SafeAreaView>
    );
  }

  return (
    <>
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
      <AlertDialog open={addressDialogOpen} onOpenChange={setAddressDialogOpen}>
        <AlertDialogContent className="min-w-full">
          <AlertDialogHeader>
            <AlertDialogTitle>Chọn địa chỉ giao hàng</AlertDialogTitle>
          </AlertDialogHeader>
          {addressesLoading ? (
            <Indicator text="Đang tải địa chỉ..." inline className="py-6" />
          ) : addresses.length === 0 ? (
            <View className="gap-3">
              <Text className="text-sm text-muted-foreground">
                Bạn chưa có địa chỉ giao hàng.
              </Text>
              <Button onPress={() => router.push('/(settings)/address-setting' as any)}>
                <Text>Thêm địa chỉ</Text>
              </Button>
            </View>
          ) : (
            <ScrollView className="max-h-[360px]">
              <View className="gap-3">
                {addresses.map((address) => {
                  const isSelected = selectedAddressId === address.id;
                  return (
                    <Pressable
                      key={address.id}
                      onPress={() => {
                        setSelectedAddressId(address.id);
                        setAddressDialogOpen(false);
                      }}
                      className={cn(
                        'rounded-lg border p-3',
                        isSelected ? 'border-primary bg-primary/5' : 'border-border'
                      )}
                    >
                      <View className="flex-row items-center justify-between">
                        <Text className="font-semibold">{address.tag || 'Địa chỉ'}</Text>
                        {address.isDefault ? (
                          <Text className="text-xs text-primary">Mặc định</Text>
                        ) : null}
                      </View>
                      <Text className="mt-1 text-sm text-muted-foreground">
                        {address.recipientName} • {address.recipientPhone}
                      </Text>
                      <Text className="mt-1 text-sm text-muted-foreground">
                        {formatAddress(address) || 'Chưa có địa chỉ chi tiết'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
          )}
          <AlertDialogFooter className="flex-row gap-2">
            <AlertDialogCancel className="flex-1">
              <Text>Đóng</Text>
            </AlertDialogCancel>
            <AlertDialogAction
              className="flex-1"
              onPress={() => router.push('/(settings)/address-setting' as any)}
            >
              <Text>Quản lý địa chỉ</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <AlertDialogContent className="min-w-full">
          <AlertDialogHeader>
            <AlertDialogTitle>Chọn phương thức thanh toán</AlertDialogTitle>
          </AlertDialogHeader>
          <ScrollView className="max-h-[360px]">
            <View className="gap-3">
              {paymentMethodOptions.map((option) => {
                const isSelected = option.value === paymentMethod;
                return (
                  <Pressable
                    key={option.value}
                    onPress={() => {
                      setPaymentMethod(option.value);
                      setPaymentDialogOpen(false);
                    }}
                    className={cn(
                      'rounded-lg border p-3',
                      isSelected ? 'border-primary bg-primary/5' : 'border-border'
                    )}
                  >
                    <Text className="font-semibold">{option.label}</Text>
                    {isSelected ? (
                      <Text className="mt-1 text-xs text-primary">Đang chọn</Text>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
          <AlertDialogFooter className="flex-row gap-2">
            <AlertDialogCancel className="flex-1">
              <Text>Đóng</Text>
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <HeaderBack title="Thanh toán" />
      <ScrollView className="flex-1 p-4">
        {orderType === OrderType.delivery && (
          <Card className="mb-4 gap-4 p-4">
            <CardHeader className="flex-row justify-between px-0">
              <CardTitle className="text-base">
                {/*<MapPin size={18} className="mr-2" />*/}
                Địa chỉ giao hàng
              </CardTitle>
              <Button variant="outline" onPress={() => setAddressDialogOpen(true)}>
                <Text>Chọn địa chỉ</Text>
              </Button>
            </CardHeader>
            <CardContent className="gap-2">
              {addressesLoading ? (
                <Indicator text="Đang tải địa chỉ..." inline />
              ) : addresses.length === 0 ? (
                <View className="gap-3">
                  <Text className="text-sm text-muted-foreground">
                    Bạn chưa có địa chỉ giao hàng.
                  </Text>
                  <Button onPress={() => router.push('/(settings)/address-setting' as any)}>
                    <Text>Thêm địa chỉ</Text>
                  </Button>
                </View>
              ) : (
                <View className="gap-3">
                  <Pressable
                    onPress={() => setAddressDialogOpen(true)}
                    className="rounded-lg border border-border p-3"
                  >
                    <View className="flex-row items-center justify-between">
                      <Text className="font-semibold">
                        {selectedAddress?.tag || 'Chọn địa chỉ'}
                      </Text>
                      {selectedAddress?.isDefault ? (
                        <Text className="text-xs text-primary">Mặc định</Text>
                      ) : (
                        <Text className="text-xs text-primary">Thay đổi</Text>
                      )}
                    </View>
                    {selectedAddress ? (
                      <>
                        <Text className="mt-1 text-sm text-muted-foreground">
                          {selectedAddress.recipientName} • {selectedAddress.recipientPhone}
                        </Text>
                        <Text className="mt-1 text-sm text-muted-foreground">
                          {selectedAddressLabel || 'Chưa có địa chỉ chi tiết'}
                        </Text>
                      </>
                    ) : (
                      <Text className="mt-1 text-sm text-muted-foreground">
                        Chọn địa chỉ giao hàng để tiếp tục.
                      </Text>
                    )}
                  </Pressable>
                </View>
              )}
            </CardContent>
          </Card>
        )}

        {orderType === OrderType.dineIn && isDineInPaymentStep && (
          <Card className="mb-4 gap-4 p-0">
            <CardHeader className="p-4 pb-0">
              <CardTitle>Món đã gọi</CardTitle>
            </CardHeader>
            <CardContent className="gap-4 px-4">
              {orderedItems.length === 0 ? (
                <Text className="text-sm text-muted-foreground">
                  Chưa có món đã gọi tại nhà hàng.
                </Text>
              ) : (
                orderedItems.map((item, index) => (
                  <MenuItemOrder
                    key={item.id ?? String(index)}
                    name={getOrderItemName(item)}
                    price={formatCurrency({ value: getOrderItemUnitPrice(item) })}
                    quantity={getOrderItemQuantity(item)}
                    note={item.specialInstructions}
                    total={formatCurrency({ value: getOrderItemTotal(item) })}
                  />
                ))
              )}
            </CardContent>
          </Card>
        )}

        {orderType !== OrderType.dineIn && (
          <Textarea
            placeholder="Yêu cầu đặc biệt..."
            value={notes}
            onChangeText={setNotes}
            className="mb-4 min-h-[80px]"
          />
        )}

        <View className="mb-4 flex-row gap-2">
          <Input
            placeholder="Nhập mã giảm giá"
            value={discountCode}
            onChangeText={setDiscountCode}
            className="flex-1"
          />
          <Button variant="outline">
            <Text>Áp dụng</Text>
          </Button>
        </View>

        {shouldShowPaymentMethod && (
          <Card className="mb-4">
            <CardHeader>
              <CardTitle>Phương thức thanh toán</CardTitle>
            </CardHeader>
            <CardContent className="gap-3">
              <Pressable
                onPress={() => setPaymentDialogOpen(true)}
                className="rounded-lg border border-border p-3"
              >
                <View className="flex-row items-center justify-between">
                  <Text className="font-semibold">{paymentMethodLabel}</Text>
                  <Text className="text-xs text-primary">Thay đổi</Text>
                </View>
              </Pressable>
            </CardContent>
          </Card>
        )}
        <Card className="mb-4 gap-4 p-0">
          <CardHeader className="p-4 pb-0">
            <CardTitle className="flex-row items-center">
              {/*<DollarSign size={18} className="mr-2" />*/}
              Thanh toán
            </CardTitle>
          </CardHeader>
          <CardContent className="gap-2 px-4">
            <View className="flex-row justify-between">
              <Text className="text-sm text-muted-foreground">Tạm tính</Text>
              <Text>{formatCurrency({ value: baseSubtotal })}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-sm text-muted-foreground">Thuế VAT (8%)</Text>
              <Text>{formatCurrency({ value: tax })}</Text>
            </View>
            {/*{serviceCharge > 0 && (*/}
            {/*  <View className="flex-row justify-between">*/}
            {/*    <Text className="text-muted-foreground">Phí dịch vụ</Text>*/}
            {/*    <Text>{formatCurrency({ value: serviceCharge })}</Text>*/}
            {/*  </View>*/}
            {/*)}*/}
            {/*{tipAmount > 0 && (*/}
            {/*  <View className="flex-row justify-between">*/}
            {/*    <Text className="text-muted-foreground">Tip</Text>*/}
            {/*    <Text>{formatCurrency({ value: tipAmount })}</Text>*/}
            {/*  </View>*/}
            {/*)}*/}
            {orderType === OrderType.delivery && hasCartSelection && (
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted-foreground">Phí giao hàng</Text>
                <Text>{formatCurrency({ value: deliveryFee })}</Text>
              </View>
            )}
            {discount > 0 && (
              <View className="flex-row justify-between">
                <Text className="text-sm text-green-600">Giảm giá</Text>
                <Text className="text-green-600">-{formatCurrency({ value: discount })}</Text>
              </View>
            )}
          </CardContent>
          <CardFooter className="flex-row items-center justify-between border-t border-border p-4">
            <Text className="font-semibold">Tổng cộng</Text>
            <Text className="text-xl font-bold text-primary">
              {formatCurrency({ value: total })}
            </Text>
          </CardFooter>
        </Card>
      </ScrollView>
      <SafeAreaView
        edges={['bottom']}
        className="border-t border-border bg-background p-4 pb-0">
        <View className="flex-row items-center justify-between gap-4">
          {isStripePayment ? (
            <ButtonCheckout
              amount={total}
              currency={appGlobal.currency}
              label={actionLabel}
              processingLabel="Đang xử lý..."
              className="w-full"
              disabled={isActionDisabled}
              orderInfo={orderInfo}
              onBeforePay={validateCheckout}
              onSuccess={async () => {
                if (orderType === OrderType.dineIn) {
                  const orderId = await handleDineInPayment(PaymentMethod.card);
                  if (orderId) {
                    navigateToSuccess(PaymentMethod.card, orderId);
                  }
                  return;
                }
                navigateToSuccess(PaymentMethod.card);
              }}
              onError={(message) =>
                alertDialog.showAlert({
                  title: 'Thanh toán thất bại',
                  description: message,
                })
              }
            />
          ) : isPaypalPayment ? (
            <ButtonPaypalCheckout
              amount={total}
              currency={appGlobal.currency}
              label={actionLabel}
              processingLabel="Đang xử lý..."
              className="w-full"
              disabled={isActionDisabled}
              orderInfo={paypalOrderInfo}
              onBeforePay={validateCheckout}
              onSuccess={async () => {
                if (orderType === OrderType.dineIn) {
                  const orderId = await handleDineInPayment(PaymentMethod.paypal);
                  if (orderId) {
                    navigateToSuccess(PaymentMethod.paypal, orderId);
                  }
                  return;
                }
                navigateToSuccess(PaymentMethod.paypal);
              }}
              onError={(message) =>
                alertDialog.showAlert({
                  title: 'Thanh toán thất bại',
                  description: message,
                })
              }
            />
          ) : (
            <Button className="w-full" onPress={handleSubmit} disabled={isActionDisabled}>
              <Text>{actionLabel}</Text>
            </Button>
          )}
        </View>
      </SafeAreaView>
    </>
  );
}
