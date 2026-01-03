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
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AlertCircle, CreditCard, FileText, MapPin, Tag } from 'lucide-react-native';
import {
  useGetAddressesQuery,
  useGetCartByIdQuery,
  useGetMyOrderQuery,
  useGetMyReservationsQuery,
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
  Reservation,
  Cart,
} from '@/constants/interfaces';
import {
  coerceNumber,
  formatAddress, formatCurrency,
  getArrayData,
  getOrderItemTotal,
  isCheckedInReservation,
} from '@/lib/utils/formatters';
import { Indicator } from '@/components/layout/indicator';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import { normalizeOrderStatus, normalizeOrderType } from '@/lib/utils/renderers';
import { Badge } from '@/components/ui/badge';
import { ButtonCheckout } from '@/components/element/payment/button-checkout';
import { ButtonPaypalCheckout } from '@/components/element/payment/button-paypal-checkout';
import { appGlobal } from '@/constants/constants';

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

export default function PaymentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useUser();
  const userId = user?.id;

  const orderTypeParam = Array.isArray(params.orderType)
    ? params.orderType[0]
    : params.orderType;
  const orderType = normalizeOrderType(orderTypeParam) ?? OrderType.delivery;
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
  } = useCart(userId);

  const { data: cartData } = useGetCartByIdQuery(cartId ?? '', { skip: !cartId });
  const { data: reservationsData } = useGetMyReservationsQuery(undefined, { skip: !userId });
  const { data: ordersData } = useGetMyOrderQuery(undefined, { skip: !userId });
  const { data: addressesData, isLoading: addressesLoading } = useGetAddressesQuery(
    userId ? { userId } : undefined,
    { skip: !userId }
  );

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [discountCode, setDiscountCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.cash);
  const alertDialog = useAlertDialog();
  console.log(paymentMethod);

  const selectedItems = useMemo(() => {
    if (selectedIds.length === 0) return cartItems;
    const selectedSet = new Set(selectedIds);
    return cartItems.filter((item) => selectedSet.has(item.id));
  }, [cartItems, selectedIds]);

  const addresses = useMemo<Address[]>(() => getArrayData<Address>(addressesData), [addressesData]);

  useEffect(() => {
    if (selectedAddressId || addresses.length === 0) return;
    const defaultAddress = addresses.find((address) => address.isDefault) ?? addresses[0];
    setSelectedAddressId(defaultAddress?.id ?? null);
  }, [addresses, selectedAddressId]);

  const selectedAddressLabel = useMemo(() => {
    if (!selectedAddressId) return '';
    const address = addresses.find((item) => item.id === selectedAddressId);
    return address ? formatAddress(address) ?? '' : '';
  }, [addresses, selectedAddressId]);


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
      ? 'Đặt món'
      : 'Đặt hàng'
    : 'Thanh toán';

  const validateCheckout = () => {
    if (!userId) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: 'Vui lòng đăng nhập để tiếp tục',
      });
      return false;
    }

    if (!hasCartSelection) {
      if (orderedItems.length === 0) {
        alertDialog.showAlert({
          title: 'Thông báo',
          description: 'Chưa có món để thanh toán',
        });
        return false;
      }

      alertDialog.showAlert({
        title: 'Thông báo',
        description: 'Chức năng thanh toán đang phát triển',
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
    notes,
    discountCode,
    paymentMethod: method,
    subtotal: String(baseSubtotal),
    tax: String(tax),
    deliveryFee: String(deliveryFee),
    discount: String(discount),
    total: String(total),
    currency: appGlobal.currency,
  });

  const navigateToSuccess = (method: PaymentMethod) => {
    router.push({
      pathname: '/(protected)/payment/success',
      params: buildPaymentParams(method),
    } as any);
  };

  const handleSubmit = async () => {
    if (!validateCheckout()) return;
    navigateToSuccess(paymentMethod);
  };

  const isActionDisabled = !hasCartSelection && orderedItems.length === 0;
  const orderInfo = {
    orderType,
    customerId: userId ?? undefined,
    restaurantId: resolvedRestaurantId ?? undefined,
    addressId: selectedAddressId ?? undefined,
    notes: notes || undefined,
    discountCode: discountCode || undefined,
    subtotal: baseSubtotal,
    tax,
    deliveryFee,
    discount,
    total,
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
      <HeaderBack title="Thanh toán" />
      <ScrollView className="flex-1 p-4">
        {orderType === OrderType.delivery && (
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="flex-row items-center">
                <MapPin size={18} className="mr-2" />
                Địa chỉ giao hàng
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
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
                <View className="space-y-3">
                  {addresses.map((address) => {
                    const isSelected = selectedAddressId === address.id;
                    return (
                      <Pressable
                        key={address.id}
                        onPress={() => setSelectedAddressId(address.id)}
                        className={`rounded-lg border p-3 ${isSelected ? 'border-primary bg-primary/5' : 'border-border'}`}>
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
                  <Button
                    variant="outline"
                    onPress={() => router.push('/(settings)/address-setting' as any)}>
                    <Text>Quản lý địa chỉ</Text>
                  </Button>
                </View>
              )}
            </CardContent>
          </Card>
        )}

        <Textarea
          placeholder="Yêu cầu đặc biệt..."
          value={notes}
          onChangeText={setNotes}
          className="mb-4 min-h-[80px]"
        />

        <View className="flex-row gap-2 mb-4">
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

        <Select
          value={paymentMethod}
          onValueChange={(value) => setPaymentMethod(value?.value as PaymentMethod)}>
          <SelectTrigger className="mb-4">
            <SelectValue placeholder="Chọn phương thức" />
          </SelectTrigger>
          <SelectContent className="">
            <SelectGroup>
              <SelectItem label="COD - Thanh toán khi nhận hàng" value={PaymentMethod.cash} />
              <SelectItem label="PAY - Thanh toán online" value={PaymentMethod.card} />
              <SelectItem label="PayPal - Thanh toán PayPal" value={PaymentMethod.paypal} />
            </SelectGroup>
          </SelectContent>
        </Select>
        <Card className="mb-4 gap-4 p-0">
          <CardHeader className="p-4 pb-0">
            <CardTitle className="flex-row items-center">
              {/*<DollarSign size={18} className="mr-2" />*/}
              Thanh toán
            </CardTitle>
          </CardHeader>
          <CardContent className="gap-2 px-4">
            <View className="flex-row justify-between">
              <Text className="text-muted-foreground">Tạm tính</Text>
              <Text>{formatCurrency({ value: baseSubtotal })}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted-foreground">Thuế VAT (8%)</Text>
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
                <Text className="text-muted-foreground">Phí giao hàng</Text>
                <Text>{formatCurrency({ value: deliveryFee })}</Text>
              </View>
            )}
            {discount > 0 && (
              <View className="flex-row justify-between">
                <Text className="text-green-600">Giảm giá</Text>
                <Text className="text-green-600">-{formatCurrency({ value: discount })}</Text>
              </View>
            )}
          </CardContent>
          <CardFooter className="flex-row items-center justify-between border-t border-border p-4">
            <Text className="text-lg font-semibold">Tổng cộng</Text>
            <Text className="text-xl font-bold text-primary">
              {formatCurrency({ value: total })}
            </Text>
          </CardFooter>
        </Card>
      </ScrollView>
      <View className="border-t border-border bg-background px-4 pb-8 pt-4">
        <View className="flex-row items-center justify-between gap-3">
          {paymentMethod === PaymentMethod.card ? (
            <ButtonCheckout
              amount={total}
              currency={appGlobal.currency}
              label={actionLabel}
              processingLabel="Đang xử lý..."
              className="w-full"
              disabled={isActionDisabled}
              orderInfo={orderInfo}
              onBeforePay={validateCheckout}
              onSuccess={() => navigateToSuccess(PaymentMethod.card)}
              onError={(message) =>
                alertDialog.showAlert({
                  title: 'Thanh toán thất bại',
                  description: message,
                })
              }
            />
          ) : paymentMethod === PaymentMethod.paypal ? (
            <ButtonPaypalCheckout
              amount={total}
              currency={appGlobal.currency}
              label={actionLabel}
              processingLabel="Đang xử lý..."
              className="w-full"
              disabled={isActionDisabled}
              orderInfo={orderInfo}
              onBeforePay={validateCheckout}
              onSuccess={() => navigateToSuccess(PaymentMethod.paypal)}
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
      </View>
    </>
  );
}
