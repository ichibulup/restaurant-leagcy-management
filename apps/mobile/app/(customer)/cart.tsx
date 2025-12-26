import React, { useState, useMemo } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  ShoppingCart, 
  ArrowLeft,
  Minus, 
  Plus, 
  Trash2, 
  MapPin,
  FileText,
  CreditCard,
  Tag,
  ShoppingBag,
  Package,
  Bike,
  AlertCircle,
  Edit
} from 'lucide-react-native';
import { useCreateOrderMutation, useGetAllRestaurantsQuery } from '@/state/api';
import { HeaderStack } from '@/components/layout/header';
import { useAuthContext } from '@/hooks/use-auth-context';
import { useCart } from '@/hooks/use-cart';
import { OrderType, PaymentMethod } from '@/constants/interfaces';

const coerceNumber = (value: unknown) => {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

export default function CartScreen() {
  const router = useRouter();
  const { user } = useAuthContext();
  const userId = user?.user_metadata?.id;
  const {
    items: cart,
    isLoading: cartLoading,
    updateItemQuantity,
    removeItem,
    clearCart,
  } = useCart(userId);
  const [orderType, setOrderType] = useState<OrderType>(OrderType.delivery);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryPhone, setDeliveryPhone] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [discountCode, setDiscountCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.cash);
  const [restaurantId, setRestaurantId] = useState('');

  const { data: restaurants = [], isLoading: loadingRestaurants } = useGetAllRestaurantsQuery();
  const [createOrder, { isLoading: creatingOrder }] = useCreateOrderMutation();

  // Calculate totals
  const subtotal = useMemo(() => {
    return cart.reduce(
      (sum, item) => sum + coerceNumber(item.unitPrice) * item.quantity,
      0
    );
  }, [cart]);

  const taxRate = 0.08; // 8% VAT
  const tax = subtotal * taxRate;

  const deliveryFee = orderType === OrderType.delivery ? 25000 : 0;

  const discount = discountCode ? subtotal * 0.1 : 0; // 10% discount if code applied

  const total = subtotal + tax + deliveryFee - discount;

  // Cart actions
  const updateQuantity = (menuItemId: string, delta: number) => {
    const currentItem = cart.find(item => item.menuItemId === menuItemId);
    if (!currentItem) return;
    updateItemQuantity(menuItemId, currentItem.quantity + delta);
  };

  const handleRemoveItem = (menuItemId: string) => {
    Alert.alert(
      'Xóa món',
      'Bạn có chắc muốn xóa món này khỏi giỏ hàng?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => removeItem(menuItemId),
        },
      ]
    );
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      Alert.alert('Lỗi', 'Giỏ hàng trống');
      return;
    }

    if (!restaurantId) {
      Alert.alert('Lỗi', 'Vui lòng chọn nhà hàng');
      return;
    }

    if (orderType === OrderType.delivery && !deliveryAddress) {
      Alert.alert('Lỗi', 'Vui lòng nhập địa chỉ giao hàng');
      return;
    }

    if (orderType === OrderType.delivery && !deliveryPhone) {
      Alert.alert('Lỗi', 'Vui lòng nhập số điện thoại');
      return;
    }

    try {
      if (!userId) {
        Alert.alert('Lỗi', 'Vui lòng đăng nhập để đặt hàng');
        return;
      }

      const orderItems = cart
        .filter(item => item.menuItemId)
        .map(item => ({
          menuItemId: item.menuItemId as string,
          quantity: item.quantity,
          unitPrice: coerceNumber(item.unitPrice),
          specialInstructions: item.specialInstructions || '',
        }));

      const orderData = {
        customerId: userId,
        restaurantId,
        orderType,
        orderItems,
        deliveryAddress: orderType === OrderType.delivery ? deliveryAddress : undefined,
        deliveryPhone: orderType === OrderType.delivery ? deliveryPhone : undefined,
        specialInstructions,
        paymentMethod,
        subtotal,
        taxAmount: tax,
        deliveryFee,
        discountAmount: discount,
        totalAmount: total,
      };

      const result = await createOrder(orderData).unwrap();
      
      Alert.alert(
        'Thành công',
        'Đơn hàng đã được tạo!',
        [
          {
            text: 'Xem đơn hàng',
            onPress: () => router.push(`/(customer)/orders/${result.orderId}` as any),
          },
        ]
      );

      // Clear cart
      await clearCart();
    } catch (error: any) {
      Alert.alert('Lỗi', error?.data?.message || 'Không thể tạo đơn hàng');
    }
  };

  if (cartLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center p-6">
          <ActivityIndicator size="large" />
          <Text className="mt-2 text-muted-foreground">Đang tải giỏ hàng...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (cart.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center p-6">
          <ShoppingCart size={64} className="text-muted-foreground mb-4" />
          <Text className="text-xl font-semibold text-center mb-2">
            Giỏ hàng trống
          </Text>
          <Text className="text-muted-foreground text-center mb-6">
            Thêm món ăn vào giỏ hàng để đặt hàng
          </Text>
          <Button onPress={() => router.push('/(shared)/search' as any)}>
            <ShoppingBag size={18} className="mr-2" />
            <Text>Khám phá thực đơn</Text>
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <>
      {/* className="flex-1 bg-background" */}
      {/* Header */}
      <HeaderStack
        title={`Giỏ hàng (${cart.length})`}
        position="sides"
        iconLeft={ArrowLeft}
        actionLeft={() => router.back()}
        iconRight={Edit}
        // actionRight={() => router.push('/(protected)/map') }
      />
      <View className="flex-row gap-2 p-4 border-b border-border border-border">
        <Button
          variant={orderType === OrderType.dineIn ? 'default' : 'outline'}
          onPress={() => setOrderType(OrderType.dineIn)}
          className="flex-1"
        >
          <Icon as={Package} size={16} className="text-foreground active:text-primary" />
          <Text>Tại chỗ</Text>
        </Button>
        <Button
          variant={orderType === OrderType.takeaway ? 'default' : 'outline'}
          onPress={() => setOrderType(OrderType.takeaway)}
          className="flex-1"
        >
          <Icon as={ShoppingBag} size={16} className="text-foreground active:text-primary" />
          <Text>Mang đi</Text>
        </Button>
        <Button
          variant={orderType === OrderType.delivery ? 'default' : 'outline'}
          onPress={() => setOrderType(OrderType.delivery)}
          className="flex-1"
        >
          <Icon as={Bike} size={16} className="text-foreground active:text-primary" />
          <Text>Giao hàng</Text>
        </Button>
      </View>

      <ScrollView className="flex-1 p-6">
        {/* Restaurant Selection */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="flex-row items-center">
              <MapPin size={18} className="mr-2" />
              Chọn nhà hàng
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingRestaurants ? (
              <ActivityIndicator />
            ) : (
              <Select value={restaurantId} onValueChange={setRestaurantId}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn nhà hàng" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {restaurants.map((restaurant: any) => (
                      <SelectItem
                        key={restaurant.restaurantId}
                        label={restaurant.name}
                        value={restaurant.restaurantId}
                      />
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
          </CardContent>
        </Card>

        {/* Cart Items */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle>Món đã chọn ({cart.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {cart.map((item, index) => {
              const unitPriceValue = coerceNumber(item.unitPrice);

              return (
                <React.Fragment key={item.id}>
                  <View className="flex-row">
                    {/* Item Image */}
                    <Image
                      source={
                        item.itemImage
                          ? { uri: item.itemImage }
                          : require('@/public/avatar/shadcn.jpg')
                      }
                      className="w-20 h-20 rounded-md mr-3"
                    />

                    <View className="flex-1">
                      {/* Item Name & Price */}
                      <Text className="font-semibold mb-1">
                        {item.itemName || 'Món ăn'}
                      </Text>
                      <Text className="text-sm text-primary font-medium mb-2">
                        {unitPriceValue.toLocaleString('vi-VN')}₫
                      </Text>

                    {/* Special Instructions */}
                    {item.specialInstructions && (
                      <Text className="text-xs text-muted-foreground mb-2">
                        {item.specialInstructions}
                      </Text>
                    )}

                    {/* Quantity Controls */}
                    <View className="flex-row items-center justify-between">
                      <View className="flex-row items-center border border-border rounded-md">
                        <Pressable
                          onPress={() => item.menuItemId && updateQuantity(item.menuItemId, -1)}
                          className="p-2"
                        >
                          <Minus size={16} />
                        </Pressable>
                        <Text className="px-4 font-semibold">{item.quantity}</Text>
                        <Pressable
                          onPress={() => item.menuItemId && updateQuantity(item.menuItemId, 1)}
                          className="p-2"
                        >
                          <Plus size={16} />
                        </Pressable>
                      </View>

                      {/* Item Total & Delete */}
                      <View className="flex-row items-center">
                        <Text className="font-semibold mr-3">
                          {(unitPriceValue * item.quantity).toLocaleString('vi-VN')}₫
                        </Text>
                        <Pressable onPress={() => item.menuItemId && handleRemoveItem(item.menuItemId)}>
                          <Trash2 size={18} className="text-destructive" />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </View>
                {index < cart.length - 1 && <Separator />}
              </React.Fragment>
              );
            })}
          </CardContent>
        </Card>

        {/* Delivery Information (if DELIVERY) */}
        {orderType === OrderType.delivery && (
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="flex-row items-center">
                <MapPin size={18} className="mr-2" />
                Thông tin giao hàng
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                placeholder="Địa chỉ giao hàng *"
                value={deliveryAddress}
                onChangeText={setDeliveryAddress}
              />
              <Input
                placeholder="Số điện thoại *"
                value={deliveryPhone}
                onChangeText={setDeliveryPhone}
                keyboardType="phone-pad"
              />
            </CardContent>
          </Card>
        )}

        {/* Special Instructions */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="flex-row items-center">
              <FileText size={18} className="mr-2" />
              Ghi chú đơn hàng
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Yêu cầu đặc biệt..."
              value={specialInstructions}
              onChangeText={setSpecialInstructions}
              className="min-h-[80px]"
            />
          </CardContent>
        </Card>

        {/* Discount Code */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="flex-row items-center">
              <Tag size={18} className="mr-2" />
              Mã giảm giá
            </CardTitle>
          </CardHeader>
          <CardContent>
            <View className="flex-row gap-2">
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
            {discount > 0 && (
              <View className="mt-2 flex-row items-center">
                <AlertCircle size={14} className="text-green-600 mr-1" />
                <Text className="text-sm text-green-600">
                  Giảm {discount.toLocaleString('vi-VN')}₫
                </Text>
              </View>
            )}
          </CardContent>
        </Card>

        {/* Payment Method */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="flex-row items-center">
              <CreditCard size={18} className="mr-2" />
              Phương thức thanh toán
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}>
              <SelectTrigger>
                <SelectValue placeholder="Chọn phương thức" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem label="Tiền mặt" value={PaymentMethod.cash} />
                  <SelectItem label="Thẻ tín dụng" value={PaymentMethod.card} />
                  <SelectItem label="Ví điện tử" value={PaymentMethod.momo} />
                  <SelectItem label="Chuyển khoản" value={PaymentMethod.bankTransfer} />
                </SelectGroup>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Order Summary */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Tổng cộng</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <View className="flex-row justify-between">
              <Text className="text-muted-foreground">Tạm tính</Text>
              <Text>{subtotal.toLocaleString('vi-VN')}₫</Text>
            </View>

            <View className="flex-row justify-between">
              <Text className="text-muted-foreground">Thuế VAT (8%)</Text>
              <Text>{tax.toLocaleString('vi-VN')}₫</Text>
            </View>

            {orderType === OrderType.delivery && (
              <View className="flex-row justify-between">
                <Text className="text-muted-foreground">Phí giao hàng</Text>
                <Text>{deliveryFee.toLocaleString('vi-VN')}₫</Text>
              </View>
            )}

            {discount > 0 && (
              <View className="flex-row justify-between">
                <Text className="text-green-600">Giảm giá</Text>
                <Text className="text-green-600">-{discount.toLocaleString('vi-VN')}₫</Text>
              </View>
            )}

            <Separator />

            <View className="flex-row justify-between items-center">
              <Text className="text-lg font-bold">Tổng cộng</Text>
              <Text className="text-2xl font-bold text-primary">
                {total.toLocaleString('vi-VN')}₫
              </Text>
            </View>
          </CardContent>
        </Card>
      </ScrollView>
      <View className="bg-background pb-8 pt-4 px-4 border-t border-border">
        <View className="flex-row items-center justify-between gap-3">
          <Button
            className="w-full"
            onPress={handleCheckout}
            disabled={creatingOrder || !restaurantId}
          >
            <Text>Đặt hàng</Text>
          </Button>
          {/*<View className="flex-1 justify-center items-center">*/}
          {/*  <Text className="text-lg font-semibold text-foreground">Tin nhắn</Text>*/}
          {/*</View>*/}

          {/* Checkout Button */}
          {/* <Button
            onPress={handleCheckout}
            disabled={creatingOrder || !restaurantId}
            className="mb-6"
            size="lg"
          >
            {creatingOrder ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <ShoppingCart size={20} className="mr-2" />
                <Text>Đặt hàng</Text>
              </>
            )}
          </Button> */}
        </View>
      </View>
    </>
  );
}
