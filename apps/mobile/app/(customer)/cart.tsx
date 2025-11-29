import React, { useState, useMemo } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
  Image,
  TouchableOpacity,
  FlatList,
  Dimensions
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

// Cart item interface
interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  specialInstructions?: string;
  image?: string;
}

// Mock cart data - In real app, use Redux or AsyncStorage
const INITIAL_CART: CartItem[] = [
  {
    menuItemId: '1',
    name: 'Phở bò đặc biệt',
    price: 85000,
    quantity: 2,
    image: 'https://via.placeholder.com/80',
  },
  {
    menuItemId: '2',
    name: 'Bún chả Hà Nội',
    price: 75000,
    quantity: 1,
    specialInstructions: 'Ít rau',
    image: 'https://via.placeholder.com/80',
  },
];

export default function CartScreen() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>(INITIAL_CART);
  const [orderType, setOrderType] = useState<'DINE_IN' | 'TAKEOUT' | 'DELIVERY'>('DELIVERY');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryPhone, setDeliveryPhone] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [discountCode, setDiscountCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [restaurantId, setRestaurantId] = useState('');

  const { data: restaurants = [], isLoading: loadingRestaurants } = useGetAllRestaurantsQuery();
  const [createOrder, { isLoading: creatingOrder }] = useCreateOrderMutation();

  // Calculate totals
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  const taxRate = 0.08; // 8% VAT
  const tax = subtotal * taxRate;

  const deliveryFee = orderType === 'DELIVERY' ? 25000 : 0;

  const discount = discountCode ? subtotal * 0.1 : 0; // 10% discount if code applied

  const total = subtotal + tax + deliveryFee - discount;

  // Cart actions
  const updateQuantity = (menuItemId: string, delta: number) => {
    setCart(prevCart =>
      prevCart.map(item => {
        if (item.menuItemId === menuItemId) {
          const newQuantity = Math.max(0, item.quantity + delta);
          return newQuantity === 0 ? null : { ...item, quantity: newQuantity };
        }
        return item;
      }).filter(Boolean) as CartItem[]
    );
  };

  const removeItem = (menuItemId: string) => {
    Alert.alert(
      'Xóa món',
      'Bạn có chắc muốn xóa món này khỏi giỏ hàng?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => setCart(prevCart => prevCart.filter(item => item.menuItemId !== menuItemId)),
        },
      ]
    );
  };

  const updateItemInstructions = (menuItemId: string, instructions: string) => {
    setCart(prevCart =>
      prevCart.map(item =>
        item.menuItemId === menuItemId
          ? { ...item, specialInstructions: instructions }
          : item
      )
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

    if (orderType === 'DELIVERY' && !deliveryAddress) {
      Alert.alert('Lỗi', 'Vui lòng nhập địa chỉ giao hàng');
      return;
    }

    if (orderType === 'DELIVERY' && !deliveryPhone) {
      Alert.alert('Lỗi', 'Vui lòng nhập số điện thoại');
      return;
    }

    try {
      const orderData = {
        restaurantId,
        orderType,
        orderItems: cart.map(item => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          unitPrice: item.price,
          specialInstructions: item.specialInstructions || '',
        })),
        deliveryAddress: orderType === 'DELIVERY' ? deliveryAddress : undefined,
        deliveryPhone: orderType === 'DELIVERY' ? deliveryPhone : undefined,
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
      setCart([]);
    } catch (error: any) {
      Alert.alert('Lỗi', error?.data?.message || 'Không thể tạo đơn hàng');
    }
  };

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
          <Button onPress={() => router.push('/(protected)/search' as any)}>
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
          variant={orderType === 'DINE_IN' ? 'default' : 'outline'}
          onPress={() => setOrderType('DINE_IN')}
          className="flex-1"
        >
          <Icon as={Package} size={16} className="text-foreground active:text-primary" />
          <Text>Tại chỗ</Text>
        </Button>
        <Button
          variant={orderType === 'TAKEOUT' ? 'default' : 'outline'}
          onPress={() => setOrderType('TAKEOUT')}
          className="flex-1"
        >
          <Icon as={ShoppingBag} size={16} className="text-foreground active:text-primary" />
          <Text>Mang đi</Text>
        </Button>
        <Button
          variant={orderType === 'DELIVERY' ? 'default' : 'outline'}
          onPress={() => setOrderType('DELIVERY')}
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
            {cart.map((item, index) => (
              <React.Fragment key={item.menuItemId}>
                <View className="flex-row">
                  {/* Item Image */}
                  {item.image && (
                    <Image
                      source={require('@/public/avatars/shadcn.jpg')}
                      className="w-20 h-20 rounded-md mr-3"
                    />
                  )}

                  <View className="flex-1">
                    {/* Item Name & Price */}
                    <Text className="font-semibold mb-1">{item.name}</Text>
                    <Text className="text-sm text-primary font-medium mb-2">
                      {item.price.toLocaleString('vi-VN')}₫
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
                          onPress={() => updateQuantity(item.menuItemId, -1)}
                          className="p-2"
                        >
                          <Minus size={16} />
                        </Pressable>
                        <Text className="px-4 font-semibold">{item.quantity}</Text>
                        <Pressable
                          onPress={() => updateQuantity(item.menuItemId, 1)}
                          className="p-2"
                        >
                          <Plus size={16} />
                        </Pressable>
                      </View>

                      {/* Item Total & Delete */}
                      <View className="flex-row items-center">
                        <Text className="font-semibold mr-3">
                          {(item.price * item.quantity).toLocaleString('vi-VN')}₫
                        </Text>
                        <Pressable onPress={() => removeItem(item.menuItemId)}>
                          <Trash2 size={18} className="text-destructive" />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </View>
                {index < cart.length - 1 && <Separator />}
              </React.Fragment>
            ))}
          </CardContent>
        </Card>

        {/* Delivery Information (if DELIVERY) */}
        {orderType === 'DELIVERY' && (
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
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger>
                <SelectValue placeholder="Chọn phương thức" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem label="Tiền mặt" value="CASH" />
                  <SelectItem label="Thẻ tín dụng" value="CREDIT_CARD" />
                  <SelectItem label="Ví điện tử" value="E_WALLET" />
                  <SelectItem label="Chuyển khoản" value="BANK_TRANSFER" />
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

            {orderType === 'DELIVERY' && (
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
      <View className="bg-background pb-10 pt-4 px-4 border-t border-border">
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
