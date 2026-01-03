import React, { useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AlertCircle, RefreshCcw, } from 'lucide-react-native';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { HeaderBack } from '@/components/layout/header';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import { useGetOrderByIdQuery, useUpdateDeliveryMutation } from '@/state/api';
import {
  Address,
  Delivery,
  DeliveryStaff,
  DeliveryStatus,
  Order,
  OrderItem,
  OrderStatus,
  OrderType,
  Payment,
  PaymentMethod,
  User,
  UserRole,
} from '@/constants/interfaces';
import {
  coerceNumber,
  formatAddress,
  formatCurrency,
  formatDateTime,
  getCustomerName,
  getCustomerPhone,
  getDeliveryStaffName,
  getDeliveryStaffPhone,
  getOrderCode,
  getOrderId,
  getOrderItemName,
  getOrderItemQuantity,
  getOrderItems,
  getOrderItemTotal,
  getOrderItemUnitPrice,
  getPrimaryPayment,
  toStringValue,
  unwrapApiData,
} from '@/lib/utils/formatters';
import { useTracking } from '@/hooks/use-tracking';
import { useUser } from '@/hooks/use-user';
import { Indicator } from '@/components/layout/indicator';
import {
  getDeliveryActionLabel,
  getDeliveryNextStatus,
  getDeliveryStatusLabel,
  getOrderStatusLabel,
  getOrderStatusVariant,
  getOrderTypeDetailLabel,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
  getPaymentStatusVariant,
  normalizeDeliveryStatus,
  normalizeOrderStatus,
  normalizeOrderType,
  normalizePaymentStatus,
} from '@/lib/utils/renderers';
import { MenuItemOrder } from '@/components/element/menu';
import { AvatarOrder } from '@/components/element/avatar';

type OrderItemRecord = OrderItem & {
  menuItem?: { name?: string | null } | null;
  itemName?: string | null;
  name?: string | null;
};

type DeliveryRecord = Partial<Delivery> & {
  deliveryStaff?: DeliveryStaff | null;
  staff?: User | null;
};

type OrderRecord = Partial<Order> & {
  items?: OrderItemRecord[] | null;
  orderItems?: OrderItemRecord[] | null;
  payments?: Payment[] | null;
  address?: Address | null;
  customer?: User | null;
  delivery?: DeliveryRecord | null;
  restaurant?: { name?: string | null } | null;
  deliveryId?: string | null;
};

export default function OrderDetailScreen() {
  const router = useRouter();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { id } = useLocalSearchParams<{ id?: string }>();
  const orderId = Array.isArray(id) ? id[0] : id;
  const { data, isLoading, isFetching, error, refetch } = useGetOrderByIdQuery(orderId ?? '', {
    skip: !orderId,
  });
  const order = useMemo(() => unwrapApiData<OrderRecord>(data), [data]);
  const items = useMemo(() => getOrderItems(order), [order]);
  const { user } = useUser();
  const { setTrackingTarget } = useTracking();
  const role = user?.role ?? UserRole.customer;
  const isDeliveryRole = role === UserRole.delivery;
  const alertDialog = useAlertDialog();
  const [updateDelivery, { isLoading: updatingDelivery }] = useUpdateDeliveryMutation();

  const deliveryStatus = normalizeDeliveryStatus(order?.delivery?.status); // ? order?.deliveryStatus

  useEffect(() => {
    if (!order) return;
    const type = normalizeOrderType(order.orderType);
    const isActiveDelivery =
      type === OrderType.delivery &&
      deliveryStatus != null &&
      ![DeliveryStatus.delivered, DeliveryStatus.failed, DeliveryStatus.cancelled].includes(
        deliveryStatus
      );

    if (!isActiveDelivery) {
      setTrackingTarget(null);
      return;
    }

    const resolvedOrderId = getOrderId(order);
    const deliveryId = toStringValue(order?.delivery?.id ?? order?.deliveryId);
    if (!deliveryId) {
      setTrackingTarget(null);
      return;
    }

    setTrackingTarget({
      orderId: resolvedOrderId || null,
      deliveryId,
    });
  }, [deliveryStatus, order, setTrackingTarget]);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <Indicator text="Đang tải chi tiết đơn hàng..." />
      </SafeAreaView>
    );
  }

  if (error || !order) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center p-6">
          <AlertCircle size={64} className="mb-4 text-destructive" />
          <Text className="mb-4 text-center text-destructive">Không thể tải chi tiết đơn hàng</Text>
          <Button onPress={() => refetch()}>
            <RefreshCcw size={16} className="mr-2" />
            <Text>Thử lại</Text>
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  // @ts-ignore
  const delivery = order?.delivery?.deliveryStaff?.user;
  const customer = order.customer;
  const orderCode = getOrderCode(order);
  const displayId = orderCode || getOrderId(order);
  const orderStatus = normalizeOrderStatus(order.status);
  const statusLabel = getOrderStatusLabel(orderStatus);
  const statusVariant = getOrderStatusVariant(orderStatus);
  const orderType = normalizeOrderType(order.orderType);
  const orderTypeLabel = getOrderTypeDetailLabel(orderType, 'Đơn hàng');
  const createdAtLabel = order.createdAt
    ? formatDateTime({ date: order.createdAt })
    : 'Không rõ thời gian';
  const payment = getPrimaryPayment(order);
  const paymentStatus = normalizePaymentStatus(order.paymentStatus ?? payment?.status);
  const paymentLabel = getPaymentStatusLabel(paymentStatus);
  const paymentVariant = getPaymentStatusVariant(paymentStatus);
  const paymentMethod = payment?.method ?? null;
  const paymentMethodLabel = getPaymentMethodLabel(paymentMethod);

  const subtotal = coerceNumber(
    order.totalAmount ?? items.reduce((sum, item) => sum + getOrderItemTotal(item), 0)
  );
  const taxAmount = coerceNumber(order.taxAmount);
  const discountAmount = coerceNumber(order.discountAmount);
  const serviceCharge = coerceNumber(order.serviceCharge);
  const tipAmount = coerceNumber(order.tipAmount);
  const deliveryFee = coerceNumber(order.deliveryFee);
  const finalAmount =
    coerceNumber(order.finalAmount) ||
    Math.max(0, subtotal - discountAmount + taxAmount + serviceCharge + tipAmount + deliveryFee);

  const address = order.address ?? null;
  const addressLabel = formatAddress(address);
  const contactName = isDeliveryRole
    ? getCustomerName(order, address)
    : getDeliveryStaffName(order.delivery ?? null);
  const contactPhone = isDeliveryRole
    ? getCustomerPhone(order, address)
    : getDeliveryStaffPhone(order.delivery ?? null);
  const deliveryStatusLabel = deliveryStatus
    ? getDeliveryStatusLabel(deliveryStatus)
    : null;
  const deliveryId = toStringValue(order?.delivery?.id ?? order?.deliveryId) || null;
  const nextDeliveryStatus = deliveryStatus ? getDeliveryNextStatus(deliveryStatus) : null;
  const canTrack =
    orderType === OrderType.delivery &&
    deliveryStatus &&
    ![DeliveryStatus.delivered, DeliveryStatus.failed, DeliveryStatus.cancelled].includes(
      deliveryStatus
    );

  const handleUpdateDeliveryStatus = async () => {
    if (!deliveryId || !deliveryStatus || !nextDeliveryStatus) return;

    const runUpdate = async () => {
      try {
        await updateDelivery({ id: deliveryId, status: nextDeliveryStatus }).unwrap();
        await refetch();
      } catch (err: any) {
        alertDialog.showAlert({
          title: 'Lỗi',
          description: err?.data?.message || 'Không thể cập nhật trạng thái giao hàng.',
        });
      }
    };

    if (nextDeliveryStatus === DeliveryStatus.delivered) {
      alertDialog.showAlert({
        title: 'Xác nhận',
        description: 'Đã giao hàng cho khách?',
        actions: [
          { label: 'Hủy', isCancel: true },
          { label: 'Hoàn tất', onPress: runUpdate },
        ],
      });
      return;
    }

    await runUpdate();
  };

  return (
    <>
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
      <HeaderBack
        // title={displayId ? `Đơn hàng #${displayId}` : 'Chi tiết đơn hàng'}
        title="Chi tiết đơn hàng"
        icon={RefreshCcw}
        action={refetch}
      />
      <ScrollView
        className="flex-1 p-4"
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing && isFetching}
            onRefresh={async () => {
              if (isRefreshing) return;
              setIsRefreshing(true);
              await refetch();
              setIsRefreshing(false);
            }}
          />
        }>
        <Card className="mb-4 gap-4 p-0">
          <CardHeader className="p-4 pb-0">
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <CardTitle>Thông tin đơn hàng</CardTitle>
                {/*<CardDescription className="mt-1 flex-row items-center">*/}
                {/*  <Clock size={14} className="text-muted-foreground mr-1" />*/}
                {/*  <Text className="text-sm text-muted-foreground">{createdAtLabel}</Text>*/}
                {/*</CardDescription>*/}
              </View>
              <Badge className="rounded-md" variant={statusVariant}>
                <Text className="text-xs">{statusLabel}</Text>
              </Badge>
            </View>
          </CardHeader>
          <CardContent className="gap-2 px-4">
            <AvatarOrder className="p-0 pb-2" type="edit" outline="border-muted" user={customer} />
            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-muted-foreground">Mã đơn</Text>
              <Text className="text-sm font-medium">{displayId || 'Không rõ'}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-sm text-muted-foreground">Loại đơn hàng</Text>
              <Text className="text-sm font-medium">{orderTypeLabel}</Text>
            </View>
            {order.restaurant?.name && (
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted-foreground">Nhà hàng</Text>
                <Text className="text-sm font-medium">{order.restaurant.name}</Text>
              </View>
            )}
            {/*{order.notes && (*/}
            {/*  <>*/}
            {/*    <View>*/}
            {/*      <View className="mb-2 flex-row items-center">*/}
            {/*        <FileText size={16} className="mr-2 text-muted-foreground" />*/}
            {/*        <Text className="font-medium">Ghi chú</Text>*/}
            {/*      </View>*/}
            {/*      <Text className="text-sm text-muted-foreground">{String(order.notes)}</Text>*/}
            {/*    </View>*/}
            {/*  </>*/}
            {/*)}*/}
          </CardContent>
          <CardFooter className="flex-row items-center justify-between border-t border-border p-4">
            {order.promisedAt ? (
              <>
                <Text className="text-sm text-muted-foreground">Hẹn giao</Text>
                <Text className="text-sm font-medium">
                  {formatDateTime({ date: order.promisedAt })}
                </Text>
              </>
            ) : order.deliveredAt || order.delivery?.deliveredAt ? (
              <>
                <Text className="text-sm text-muted-foreground">Đã giao lúc</Text>
                <Text className="text-sm font-medium">
                  {formatDateTime({ date: order.deliveredAt! || order.delivery?.deliveredAt })}
                </Text>
              </>
            ) : order.delivery?.pickedUpAt ? (
              <>
                <Text className="text-sm text-muted-foreground">Đã lấy đơn lúc</Text>
                <Text className="text-sm font-medium">
                  {formatDateTime({ date: order.delivery.pickedUpAt })}
                </Text>
              </>
            ) : order.delivery?.assignedAt ? (
              <>
                <Text className="text-sm text-muted-foreground">Đã nhận đơn lúc</Text>
                <Text className="text-sm font-medium">
                  {formatDateTime({ date: order.delivery.assignedAt })}
                </Text>
              </>
            ) : order.delivery?.createdAt ? (
              <>
                <Text className="text-sm text-muted-foreground">Đã đặt lúc</Text>
                <Text className="text-sm font-medium">
                  {formatDateTime({ date: order.delivery.createdAt })}
                </Text>
              </>
            ) : null}
          </CardFooter>
        </Card>

        {orderType === OrderType.delivery && (
          <Card className="mb-4 gap-4 p-0">
            <CardHeader className="p-4 pb-0">
              <View className="flex-row items-center justify-between">
                <View className="flex-1 pr-3">
                  <CardTitle>
                    {/*<Truck size={18} className="mr-2" />*/}
                    Thông tin giao hàng
                  </CardTitle>
                  {/*<CardDescription className="mt-1 flex-row items-center">*/}
                  {/*  <Clock size={14} className="text-muted-foreground mr-1" />*/}
                  {/*  <Text className="text-sm text-muted-foreground">{createdAtLabel}</Text>*/}
                  {/*</CardDescription>*/}
                </View>
                {deliveryStatusLabel && (
                  <Badge className="rounded-md">
                    <Text className="text-xs">{deliveryStatusLabel}</Text>
                  </Badge>
                )}
              </View>
            </CardHeader>
            <CardContent className="gap-2 px-4">
              <AvatarOrder
                className="p-0 pb-2"
                type="edit"
                outline="border-muted"
                user={delivery}
              />
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted-foreground">Từ</Text>
                <Text className="text-sm font-medium">
                  {/*order.restaurant?.address? || */ 'Nhà hàng'}
                </Text>
              </View>
              {addressLabel && (
                <View className="flex-row justify-between">
                  <Text className="text-sm text-muted-foreground">Đến</Text>
                  <Text className="text-sm font-medium">{addressLabel}</Text>
                  {/*<View className="flex-row items-start">*/}
                  {/*  /!*<MapPin size={16} className="mr-2 mt-1 text-muted-foreground" />*!/*/}
                  {/*  <View className="flex-1">*/}
                  {/*    <Text className="mb-1 text-sm font-medium">Địa chỉ giao hàng</Text>*/}
                  {/*    <Text className="text-sm text-muted-foreground">{addressLabel}</Text>*/}
                  {/*  </View>*/}
                  {/*</View>*/}
                </View>
              )}
              {order.deliveryNotes && (
                <View className="flex-row items-start">
                  {/*<FileText size={16} className="mr-2 mt-1 text-muted-foreground" />*/}
                  <View className="flex-1">
                    <Text className="mb-1 text-sm font-medium">Ghi chú giao hàng</Text>
                    <Text className="text-sm text-muted-foreground">
                      {String(order.deliveryNotes)}
                    </Text>
                  </View>
                </View>
              )}
              {/*{deliveryStatusLabel && (*/}
              {/*  <View className="flex-row justify-between">*/}
              {/*    <Text className="text-muted-foreground">Trạng thái giao</Text>*/}
              {/*    <Text className="font-medium">{deliveryStatusLabel}</Text>*/}
              {/*  </View>*/}
              {/*)}*/}
              {/*{order.delivery?.trackingCode && (*/}
              {/*  <View className="flex-row justify-between">*/}
              {/*    <Text className="text-muted-foreground">Mã theo dõi</Text>*/}
              {/*    <Text className="font-medium">{order.delivery.trackingCode}</Text>*/}
              {/*  </View>*/}
              {/*)}*/}
            </CardContent>
            <CardFooter className="flex-row items-center justify-between border-t border-border p-4">
              {/*<UserIcon size={16} className="mr-2 mt-1 text-muted-foreground" />*/}
              {/*<View className="flex-1">*/}
              {/*  /!*<Text className="mb-1 text-sm font-medium">*!/*/}
              {/*  /!*  {isDeliveryRole ? 'Khách hàng' : 'Tài xế giao hàng'}*!/*/}
              {/*  /!*</Text>*!/*/}
              {/*  {contactName ? (*/}
              {/*    <Text className="text-sm text-muted-foreground">{contactName}</Text>*/}
              {/*  ) : (*/}
              {/*    <Text className="text-sm text-muted-foreground">Chưa có thông tin</Text>*/}
              {/*  )}*/}
              {/*  {contactPhone && (*/}
              {/*    <View className="flex-row items-center">*/}
              {/*      /!*<Phone size={14} className="mr-2 text-muted-foreground" />*!/*/}
              {/*      <Text className="text-sm text-muted-foreground">{contactPhone}</Text>*/}
              {/*    </View>*/}
              {/*  )}*/}
              {/*</View>*/}
              <Text className="text-sm text-muted-foreground">Liên hệ</Text>
              <Text className="text-sm font-medium">{contactPhone ?? '0869692098'}</Text>
            </CardFooter>
          </Card>
        )}

        <Card className="mb-4 p-4">
          <CardHeader className="p-0">
            <View className="flex-col items-start justify-center gap-2">
              <View className="flex-1 pr-3">
                <CardTitle>Món ăn đã đặt</CardTitle>
              </View>
              <View>
                <CardDescription>{items.length} món</CardDescription>
              </View>
            </View>
          </CardHeader>
          <CardContent className="gap-4 p-0">
            {items.length === 0 ? (
              <Text className="text-sm text-muted-foreground">Chưa có món trong đơn.</Text>
            ) : (
              items.map((item, index) => (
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
              <Text>{formatCurrency({ value: subtotal })}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-sm text-muted-foreground">Thuế</Text>
              <Text>{formatCurrency({ value: taxAmount })}</Text>
            </View>
            {serviceCharge > 0 && (
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted-foreground">Phí dịch vụ</Text>
                <Text>{formatCurrency({ value: serviceCharge })}</Text>
              </View>
            )}
            {tipAmount > 0 && (
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted-foreground">Tip</Text>
                <Text>{formatCurrency({ value: tipAmount })}</Text>
              </View>
            )}
            {deliveryFee > 0 && (
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted-foreground">Phí giao hàng</Text>
                <Text>{formatCurrency({ value: deliveryFee })}</Text>
              </View>
            )}
            {discountAmount > 0 && (
              <View className="flex-row justify-between">
                <Text className="text-sm text-green-600">Giảm giá</Text>
                <Text className="text-sm text-green-600">
                  -{formatCurrency({ value: discountAmount })}
                </Text>
              </View>
            )}
            {paymentMethodLabel && (
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted-foreground">Phương thức</Text>
                <Text className="font-medium">{paymentMethodLabel}</Text>
              </View>
            )}
          </CardContent>
          <CardFooter className="flex-row items-center justify-between border-t border-border p-4">
            {/*<Text className="text-lg font-semibold">Tổng cộng</Text>*/}
            <Badge className="rounded-md" variant={paymentVariant}>
              <Text className="">
                {orderStatus !== OrderStatus.completed && paymentMethod === PaymentMethod.cash
                  ? 'Chưa thanh toán'
                  : paymentLabel}
              </Text>
            </Badge>
            {/*<View className="flex-row justify-between">*/}
            {/*  <Text className="text-muted-foreground">Trạng thái thanh toán</Text>*/}
            {/*  <Badge variant={paymentVariant}>*/}
            {/*    <Text className="text-xs">{paymentLabel}</Text>*/}
            {/*  </Badge>*/}
            {/*</View>*/}
            <Text className="text-xl font-bold text-primary">
              {formatCurrency({ value: finalAmount })}
            </Text>
          </CardFooter>
        </Card>
      </ScrollView>

      {/*{orderStatus === OrderStatus.completed && !isDeliveryRole && (*/}
      {orderStatus === OrderStatus.completed && (
        <View className="border-t border-border bg-background px-4 pb-8 pt-4">
          <View className="flex-row items-center justify-between gap-3">
            {isDeliveryRole ? (
              <Button className="w-full" disabled>
                <Text>Hoàn thành</Text>
              </Button>
            ) : (
              <Button
                className="w-full"
                // onPress={handleProceed}
                // disabled={!cartIsEmpty && selectedItems.length === 0}
              >
                <Text>Đặt lại</Text>
              </Button>
            )}
          </View>
        </View>
      )}

      {orderStatus !== OrderStatus.cancelled && orderStatus !== OrderStatus.completed && (
        <View className="border-t border-border bg-background px-4 pb-8 pt-4">
          <View className="flex-row items-center justify-between gap-3">
            {role === UserRole.customer && orderStatus === OrderStatus.pending && (
              <Button className="flex-1" variant="destructive">
                <Text>Hủy đơn hàng</Text>
              </Button>
            )}
            {/*<Button className="flex-1" variant="secondary">*/}
            {/*  <Icon as={Phone} size={16} />*/}
            {/*  <Text>{isDeliveryRole ? 'Liên hệ khách hàng' : 'Liên hệ hỗ trợ'}</Text>*/}
            {/*</Button>*/}
            {isDeliveryRole &&
              orderType === OrderType.delivery &&
              deliveryStatus &&
              nextDeliveryStatus && (
                <Button
                  className="flex-1"
                  variant="secondary"
                  onPress={handleUpdateDeliveryStatus}
                  disabled={updatingDelivery}>
                  <Text>{getDeliveryActionLabel(deliveryStatus)}</Text>
                </Button>
              )}

            {canTrack && (
              <Button
                disabled={deliveryStatus === DeliveryStatus.assigned}
                className="flex-1"
                onPress={() => router.push('/(protected)/tracking' as any)}>
                {/*<Truck size={16} className="mr-2" />*/}
                <Text>Theo dõi đơn hàng</Text>
              </Button>
            )}
          </View>
        </View>
      )}

      {/*<View className="p-4">*/}
      {/*  {canTrack && (*/}
      {/*    <Button onPress={() => router.push('/(protected)/tracking' as any)}>*/}
      {/*      /!*<Truck size={16} className="mr-2" />*!/*/}
      {/*      <Text>Theo dõi đơn hàng</Text>*/}
      {/*    </Button>*/}
      {/*  )}*/}
      {/*  {isDeliveryRole &&*/}
      {/*    orderType === OrderType.delivery &&*/}
      {/*    deliveryStatus &&*/}
      {/*    nextDeliveryStatus && (*/}
      {/*      <Button onPress={handleUpdateDeliveryStatus} disabled={updatingDelivery}>*/}
      {/*        <Text>{getDeliveryActionLabel(deliveryStatus)}</Text>*/}
      {/*      </Button>*/}
      {/*    )}*/}
      {/*</View>*/}
    </>
  );
}
