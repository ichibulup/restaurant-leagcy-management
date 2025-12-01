import React, { useState } from 'react';
import { View, ScrollView, Image, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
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
  ShoppingCart
} from 'lucide-react-native';
import { cn } from '@/lib/utils';
import Animated from 'react-native-reanimated';
import { formatCurrency } from '@/lib/utils/formatters';

export default function MenuItem() {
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
			<View className="flex-row bg-background pb-8 pt-4 px-4 gap-2 border-t border-border">
				<View className="flex-row items-center gap-4 bg-secondary rounded-md bborder-border">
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
				<View className="flex-1 items-center justify-between gap-3">
					<Button
						className="w-full"
						// onPress={onSubmit}
					>
						<Text>Thêm vào giỏ</Text>
					</Button>
					{/*<View className="flex-1 justify-center items-center">*/}
					{/*  <Text className="text-lg font-semibold text-foreground">Tin nhắn</Text>*/}
					{/*</View>*/}
				</View>
			</View>
    </View>
  );
}