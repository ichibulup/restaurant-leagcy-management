import React, { useState } from 'react';
import { View, ScrollView, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { HeaderStack } from '@/components/layout/header';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import {
  ArrowLeft,
  Share2,
  Heart,
  Clock,
  Star,
  Truck,
  Minus,
  Plus,
  Utensils,
} from 'lucide-react-native';
import { cn } from '@/lib/utils';
import { coerceNumber, formatCurrency } from '@/lib/utils/formatters';
import { useGetMenuItemByIdQuery } from '@/state/api';
import { useUser } from '@/hooks/use-user';
import { useCart } from '@/hooks/use-cart';
import { Blank, Indicator } from '@/components/layout/indicator';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/element/confirm-dialog';
import { isLoaded } from 'expo-font';

export default function MenuItemScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>(); // Lấy ID từ URL
  const [isOpen, setIsOpen] = useState(false);
  const [alert, setAlert] = useState({
    title: 'Thanh toán thông báo',
    description: 'Nội dung.',
  });
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isAddLoading, setIsAddLoading] = useState(false);
  const { user } = useUser();
  const { addItem } = useCart(user?.id);

  // Fetch dữ liệu thực tế từ DB dựa trên ID
  const { data: item, isLoading, error } = useGetMenuItemByIdQuery(id as string);

  if (isLoading) {
    return (
      <View className="flex-1 bg-background">
        <Indicator color="#EC6683" text="Đang tải món ăn..." />
      </View>
    );
  }

  if (error || !item) {
    return (
      <View className="flex-1 bg-background p-6">
        <View className="flex-1">
          <Blank
            icon={Utensils}
            title="Không tìm thấy món ăn"
            description="Món ăn này không tồn tại hoặc đã bị gỡ."
          />
        </View>
        <Button className="mt-4" onPress={() => router.back()}>
          <Text>Quay lại</Text>
        </Button>
      </View>
    );
  }

  const safePriceValue = coerceNumber(item.price);

  const handleAddToCart = async () => {
    setIsAddLoading(true);
    if (!user?.id) {
      setIsOpen(true)
      setAlert({
        title: 'Cần đăng nhập',
        description: 'Vui lòng đăng nhập để thêm món vào giỏ hàng.'
      })
      return;
    }

    const added = await addItem(
      {
        menuItemId: item.id,
        itemName: item.name,
        unitPrice: safePriceValue,
        itemImage: item.imageUrl ?? null,
      },
      quantity
    );

    setIsOpen(true)
    setAlert(
      added
        ? {
            title: 'Thành công',
            description: 'Đã thêm món vào giỏ hàng.',
          }
        : {
            title: 'Lỗi',
            description: 'Không thể thêm món vào giỏ hàng.',
          }
    );

    // Alert.alert('Thành công', 'Đã thêm món vào giỏ hàng.', [
    //   { text: 'Tiếp tục', style: 'cancel' },
    //   {
    //     text: 'Xem giỏ hàng',
    //     onPress: () => router.push('/(customer)/cart' as any),
    //   },
    // ]);
    setIsAddLoading(false)
  };

  return (
    <>
      <HeaderStack
        title={item.name}
        position="sides"
        iconLeft={ArrowLeft}
        actionLeft={() => router.back()}
        iconRight={Share2}
        actionRight={() => {}}
      />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Image Section */}
        <View className="relative aspect-square w-full bg-muted">
          {/*<Image*/}
          {/*  source={item.imageUrl ? { uri: item.imageUrl } : require('../../public/element/1.png')}*/}
          {/*  className="w-full h-full"*/}
          {/*  resizeMode="cover"*/}
          {/*/>*/}
          {item.imageUrl ? (
            <Image source={{ uri: item.imageUrl }} className="h-full w-full object-cover" />
          ) : (
            <Image
              source={require('../../../public/element/1.png')}
              className="h-full w-full object-cover"
            />
          )}
          <Button
            size="icon"
            className="absolute right-4 top-4 items-center justify-center rounded-full bg-background/80 shadow-sm"
            onPress={() => setIsFavorite(!isFavorite)}>
            <Icon
              as={Heart}
              size={24}
              className="text-professional-danger"
              // color={isFavorite ? '#ef4444' : '#1f2937'}
              // fill={isFavorite ? '#ef4444' : 'transparent'}
            />
          </Button>
          <View className="absolute bottom-4 left-0 right-0 flex-row justify-center gap-2">
            <View className="h-1.5 w-6 rounded-full bg-primary" />
            <View className="h-1.5 w-6 rounded-full bg-background/50" />
            <View className="h-1.5 w-6 rounded-full bg-background/50" />
          </View>
        </View>

        <View className="gap-4 p-4">
          {/* Title & Price */}
          <View className="gap-2">
            <Text className="text-2xl font-bold text-foreground">{item.name}</Text>
            <Text className="text-2xl font-bold text-primary">
              {formatCurrency({ value: item.price })}
            </Text>
          </View>

          {/* Info Row */}
          {/*<View className="flex-row items-center justify-between border-y border-border py-4">*/}
          {/*  <View className="flex-row items-center gap-2">*/}
          {/*    <Icon as={Truck} size={24} className="text-primary" />*/}
          {/*    <Text className="text-sm text-muted-foreground">Free Delivery</Text>*/}
          {/*  </View>*/}
          {/*  <View className="flex-row items-center gap-2">*/}
          {/*    <Icon as={Clock} size={24} className="text-primary" />*/}
          {/*    <Text className="text-sm text-muted-foreground">{item.preparationTime} phút</Text>*/}
          {/*  </View>*/}
          {/*  <View className="flex-row items-center gap-2">*/}
          {/*    <Icon as={Star} size={24} className="fill-yellow-500 text-yellow-500" />*/}
          {/*    <Text className="text-sm font-medium">{item.rating}</Text>*/}
          {/*  </View>*/}
          {/*</View>*/}

          {/* Description */}
          {/*<View className="gap-2">*/}
          {/*  <Text className="text-lg font-semibold">Mô tả</Text>*/}
          {/*  <Text className="leading-6 text-muted-foreground">{item.description}</Text>*/}
          {/*</View>*/}
        </View>

        <View className="gap-4">
          {/* Info Row */}
          <View className="flex-row items-center justify-between border-y border-border p-4">
            <View className="flex-row items-center gap-2">
              <Icon as={Truck} size={24} className="text-primary" />
              <Text className="text-sm text-muted-foreground">Giao hàng Miễn phí</Text>
            </View>
            <View className="flex-row items-center gap-2">
              <Icon as={Clock} size={24} className="text-primary" />
              <Text className="text-sm text-muted-foreground">{item.preparationTime} phút</Text>
            </View>
            <View className="flex-row items-center gap-2">
              <Icon as={Star} size={24} className="fill-yellow-500 text-yellow-500" />
              <Text className="text-sm font-medium">{item.rating}</Text>
            </View>
          </View>
        </View>

        {/* Description */}
        <View className="gap-4 p-4">
          <View className="gap-2">
            <Text className="text-lg font-semibold">Mô tả</Text>
            <Text className="leading-6 text-muted-foreground">
              {item.description ||
                'Chưa có mô tả cho món ăn này. Nhưng chúng tôi đảm bảo hương vị sẽ khiến bạn hài lòng.'}
            </Text>
          </View>
        </View>

        {/* Description */}
        {/*<View className="gap-2">*/}
        {/*  <Text className="text-lg font-bold">Mô tả món ăn</Text>*/}
        {/*  <Text className="leading-6 text-muted-foreground">*/}
        {/*    {item.description ||*/}
        {/*      'Chưa có mô tả cho món ăn này. Nhưng chúng tôi đảm bảo hương vị sẽ khiến bạn hài lòng.'}*/}
        {/*  </Text>*/}
        {/*</View>*/}

        <View className="hidden gap-4 p-4">
          {/* Title & Price */}
          {/*<View className="gap-1">*/}
          {/*  <View className="flex-row items-center gap-2">*/}
          {/*    <Text className="flex-1 text-2xl font-extrabold">{item.name}</Text>*/}
          {/*    {item.isFeatured && (*/}
          {/*      <View className="rounded bg-amber-100 px-2 py-1">*/}
          {/*        <Text className="text-[10px] font-bold uppercase text-amber-600">Nổi bật</Text>*/}
          {/*      </View>*/}
          {/*    )}*/}
          {/*  </View>*/}
          {/*  <Text className="text-2xl font-black text-primary">*/}
          {/*    {formatCurrency({ value: priceValue, currency: 'VND' })}*/}
          {/*  </Text>*/}
          {/*</View>*/}

          {/* Info Row */}
          <View className="flex-row items-center justify-between border-y border-border/50 py-4">
            <View className="flex-1 items-center">
              <Truck size={20} className="mb-1 text-professional-main" />
              <Text className="text-[10px] font-bold uppercase text-muted-foreground">
                Giao hàng
              </Text>
              <Text className="text-xs font-semibold">Miễn phí</Text>
            </View>
            <View className="h-8 w-[1px] bg-border/50" />
            <View className="flex-1 items-center">
              <Clock size={20} className="mb-1 text-professional-main" />
              <Text className="text-[10px] font-bold uppercase text-muted-foreground">
                Thời gian
              </Text>
              <Text className="text-xs font-semibold">{item.preparationTime || 20} phút</Text>
            </View>
            <View className="h-8 w-[1px] bg-border/50" />
            <View className="flex-1 items-center">
              <Star size={20} className="mb-1 text-amber-500" fill="#f59e0b" />
              <Text className="text-[10px] font-bold uppercase text-muted-foreground">
                Đánh giá
              </Text>
              <Text className="text-xs font-semibold">4.8 (100+)</Text>
            </View>
          </View>

          {/* Allergens & Nutrition if available */}
          {(item.allergens?.length > 0 || item.calories) && (
            <View className="gap-2 rounded-2xl bg-secondary/30 p-4">
              {item.calories && (
                <Text className="text-xs text-muted-foreground">
                  🔥 Năng lượng:{' '}
                  <Text className="font-bold text-foreground">{item.calories} kcal</Text>
                </Text>
              )}
              {item.allergens?.length > 0 && (
                <Text className="text-xs text-muted-foreground">
                  ⚠️ Dị ứng:{' '}
                  <Text className="font-bold text-foreground">{item.allergens.join(', ')}</Text>
                </Text>
              )}
            </View>
          )}
        </View>
        <View className="gap-4 p-4 pt-0">
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-semibold">Gợi ý cho bạn</Text>
            <TouchableOpacity>
              <Text className="text-sm font-medium text-primary">Xem tất cả</Text>
            </TouchableOpacity>
          </View>

          {/* Mock Recommended Items */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="gap-4">
            {[1, 2, 3].map((i, index) => (
              <View key={i} className={cn('ml-4 w-40 gap-2', index ? '' : 'm-0')}>
                <View className="h-40 w-40 overflow-hidden rounded-2xl bg-muted">
                  <Image
                    source={{
                      uri: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
                    }}
                    className="h-full w-full"
                  />
                </View>
                <Text className="font-medium" numberOfLines={1}>
                  Burger Đặc Biệt {i}
                </Text>
                <Text className="font-semibold text-primary">
                  {formatCurrency({ value: '95000' })}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      {/* Bottom Bar: Quantity & Add to Cart */}
      <SafeAreaView edges={['bottom']} className="border-t border-border bg-background p-4 pb-0">
        <View className="flex-row items-center justify-between gap-4">
          <View className="bborder-border flex-row items-center gap-4 rounded-md bg-secondary">
            <TouchableOpacity
              onPress={() => setQuantity(Math.max(1, quantity - 1))}
              className="h-9 w-9 items-center justify-center">
              <Icon as={Minus} size={20} className="text-foreground" />
            </TouchableOpacity>

            <Text className="w-6 text-center text-lg font-semibold">{quantity}</Text>

            <TouchableOpacity
              onPress={() => setQuantity(quantity + 1)}
              className="h-9 w-9 items-center justify-center">
              <Icon as={Plus} size={20} className="text-foreground" />
            </TouchableOpacity>
          </View>
          <Button
            className="flex-1"
            disabled={isAddLoading}
            // onPress={onSubmit}
            onPress={handleAddToCart}>
            <Text>Thêm vào giỏ</Text>
            <Text className="font-medium">
              •{"  "}{formatCurrency({ value: safePriceValue * quantity, currency: 'VND' })}
            </Text>
          </Button>
        </View>
      </SafeAreaView>
      {/*<View className="flex-row gap-4 border-t border-border bg-background px-4 pb-10 pt-4 shadow-2xl">*/}
      {/*  <View className="flex-row items-center gap-4 rounded-xl bg-secondary px-2">*/}
      {/*    <TouchableOpacity*/}
      {/*      onPress={() => setQuantity(Math.max(1, quantity - 1))}*/}
      {/*      className="h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm">*/}
      {/*      <Minus size={18} className="text-foreground" />*/}
      {/*    </TouchableOpacity>*/}

      {/*    <Text className="w-6 text-center text-xl font-bold">{quantity}</Text>*/}

      {/*    <TouchableOpacity*/}
      {/*      onPress={() => setQuantity(quantity + 1)}*/}
      {/*      className="h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm">*/}
      {/*      <Plus size={18} className="text-foreground" />*/}
      {/*    </TouchableOpacity>*/}
      {/*  </View>*/}

      {/*  <Button*/}
      {/*    className="h-12 flex-1 flex-row items-center gap-2 rounded-xl"*/}
      {/*  >*/}
      {/*    <Text className="text-lg font-bold">Thêm vào giỏ</Text>*/}
      {/*    <Text className="font-medium text-white/70">*/}
      {/*      • {formatCurrency({ value: priceValue * quantity, currency: 'VND' })}*/}
      {/*    </Text>*/}
      {/*  </Button>*/}
      {/*</View>*/}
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

export function Idx() {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);

  const item = {
    id: "1",
    name: "Burger Bò Phô Mai",
    slug: "burger-bo-pho-mai",
    price: 125000,
    description: "Burger bò phô mai là món ăn đặc trưng của nhà hàng chúng tôi, được chế biến từ thịt bò tươi ngon và phô mai nhập khẩu cao cấp. Rất đáng để thử!",
    imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    isAvailable: true,
    rating: 4.5,
    preparationTime: 25,
    delivery: "Free Delivery"
    // restaurantId    String
    // menuId          String
    // categoryId      String?
    // displayOrder    Int       @default(0)
    // isFeatured      Boolean   @default(false)
    // allergens       String[]
    // calories        Int?
    // dietaryInfo     String[]
  };

  return (
    <View className="flex-1 bg-background">
      <HeaderStack
        title="Chi tiết món ăn"
        position="sides"
        iconLeft={ArrowLeft}
        actionLeft={() => router.back()}
        iconRight={Share2}
        actionRight={() => {}}
      />

      <ScrollView className="flex-1 p-4" showsVerticalScrollIndicator={false}>
        {/* Image Section */}
        <View className="relative w-full aspect-square bg-muted">
          <Image
            source={{ uri: item.imageUrl }}
            className="w-full h-full rounded-md"
            resizeMode="cover"
          />

          {/* Favorite Button */}
          <TouchableOpacity
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-background/80 items-center justify-center shadow-sm"
            onPress={() => setIsFavorite(!isFavorite)}
          >
            <Icon
              as={Heart}
              size={24}
              className={isFavorite ? "text-red-500 fill-red-500" : "text-foreground"}
            />
          </TouchableOpacity>

          {/* Indicators */}
          <View className="absolute bottom-4 left-0 right-0 flex-row justify-center gap-2">
            <View className="w-6 h-1.5 rounded-full bg-primary" />
            <View className="w-6 h-1.5 rounded-full bg-background/50" />
            <View className="w-6 h-1.5 rounded-full bg-background/50" />
          </View>
        </View>

        <View className="gap-4 p-4 px-0">
          {/* Title & Price */}
          <View className="gap-2">
            <Text className="text-2xl font-bold text-foreground">{item.name} 🍔</Text>
            <Text className="text-2xl font-bold text-primary">{formatCurrency({ value: item.price })}</Text>
          </View>

          {/* Info Row */}
          <View className="flex-row justify-between items-center py-4 border-y border-border">
            <View className="flex-row items-center gap-2">
              <Icon as={Truck} size={24} className="text-primary" />
              <Text className="text-sm text-muted-foreground">Free Delivery</Text>
            </View>
            <View className="flex-row items-center gap-2">
              <Icon as={Clock} size={24} className="text-primary" />
              <Text className="text-sm text-muted-foreground">{item.preparationTime} phút</Text>
            </View>
            <View className="flex-row items-center gap-2">
              <Icon as={Star} size={24} className="text-yellow-500 fill-yellow-500" />
              <Text className="text-sm font-medium">{item.rating}</Text>
            </View>
          </View>

          {/* Description */}
          <View className="gap-2">
            <Text className="text-lg font-semibold">Mô tả</Text>
            <Text className="text-muted-foreground leading-6">
              {item.description}
            </Text>
          </View>
        </View>

				{/* Recommended */}
				<View className="gap-4 mb-4">
					<View className="flex-row justify-between items-center">
						<Text className="text-lg font-semibold">Gợi ý cho bạn</Text>
						<TouchableOpacity>
							<Text className="text-primary text-sm font-medium">Xem tất cả</Text>
						</TouchableOpacity>
					</View>

					{/* Mock Recommended Items */}
					<ScrollView horizontal showsHorizontalScrollIndicator={false} className="gap-4">
						{[1, 2, 3].map((i) => (
							<View key={i} className="w-40 gap-2 mr-4">
								<View className="w-40 h-40 rounded-2xl bg-muted overflow-hidden">
									<Image
										source={{ uri: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60" }}
										className="w-full h-full"
									/>
								</View>
								<Text className="font-medium" numberOfLines={1}>Burger Đặc Biệt {i}</Text>
								<Text className="text-primary font-semibold">{formatCurrency({ value: "95000" })}</Text>
							</View>
						))}
					</ScrollView>
				</View>
      </ScrollView>

      {/* Bottom Bar */}
      {/* <View className="absolute bottom-0 left-0 right-0 p-4 bg-background border-t border-border flex-row items-center gap-4 pb-8">
        <View className="flex-row items-center gap-4 bg-secondary/50 rounded-full px-4 py-2">
          <TouchableOpacity 
            onPress={() => setQuantity(Math.max(1, quantity - 1))}
            className="w-8 h-8 items-center justify-center"
          >
            <Icon as={Minus} size={20} className="text-foreground" />
          </TouchableOpacity>
          
          <Text className="text-lg font-semibold w-6 text-center">{quantity}</Text>
          
          <TouchableOpacity 
            onPress={() => setQuantity(quantity + 1)}
            className="w-8 h-8 items-center justify-center"
          >
            <Icon as={Plus} size={20} className="text-foreground" />
          </TouchableOpacity>
        </View>

        <Button className="flex-1 rounded-full h-14 flex-row gap-2" size="lg">
          <Icon as={ShoppingCart} size={20} className="text-primary-foreground" />
          <Text className="text-primary-foreground font-semibold text-base">Thêm vào giỏ</Text>
        </Button>
      </View> */}
			{/*<View className="flex-row bg-background pb-8 pt-4 px-4 gap-2 border-t border-border">*/}
			{/*	<View className="flex-row items-center gap-4 bg-secondary rounded-md bborder-border">*/}
      {/*    <TouchableOpacity*/}
      {/*      onPress={() => setQuantity(Math.max(1, quantity - 1))}*/}
      {/*      className="w-8 h-8 items-center justify-center"*/}
      {/*    >*/}
      {/*      <Icon as={Minus} size={20} className="text-foreground" />*/}
      {/*    </TouchableOpacity>*/}

      {/*    <Text className="text-lg font-semibold w-6 text-center">{quantity}</Text>*/}

      {/*    <TouchableOpacity*/}
      {/*      onPress={() => setQuantity(quantity + 1)}*/}
      {/*      className="w-8 h-8 items-center justify-center"*/}
      {/*    >*/}
      {/*      <Icon as={Plus} size={20} className="text-foreground" />*/}
      {/*    </TouchableOpacity>*/}
      {/*  </View>*/}
			{/*	<View className="flex-1 items-center justify-between gap-3">*/}
			{/*		<Button*/}
			{/*			className="w-full"*/}
			{/*			// onPress={onSubmit}*/}
			{/*		>*/}
			{/*			<Text>Thêm vào giỏ</Text>*/}
			{/*		</Button>*/}
			{/*		/!*<View className="flex-1 justify-center items-center">*!/*/}
			{/*		/!*  <Text className="text-lg font-semibold text-foreground">Tin nhắn</Text>*!/*/}
			{/*		/!*</View>*!/*/}
			{/*	</View>*/}
			{/*</View>*/}
    </View>
  );
}
