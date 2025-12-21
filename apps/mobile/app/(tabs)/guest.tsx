import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { ShoppingCartButton } from '@/components/element/shopping-cart';
import { SearchBar, SearchBarHolder } from '@/components/element/search-bar';
import { Link, Stack, router } from 'expo-router';
import {
  Search,
  MapPin,
  Star,
  Clock,
  Users,
  UtensilsCrossed,
  Calendar,
  Heart,
  TrendingUp,
  Award,
  Utensils,
  ShoppingCart,
  Bell,
  Gift,
  Phone,
  ChefHat,
  Camera,
  MessageCircle, Menu
} from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import * as React from 'react';
import { Image, ScrollView, TouchableOpacity, View, FlatList, Dimensions } from 'react-native';
import { appGlobal, restaurantColors, quickActions } from '@/constants/constants';

import { ThemeToggle } from '@/components/element/theme-toggle';
import { UserMenu } from '@/components/form/auth/user-menu';
import { Icon } from "@/components/ui/icon";
import { HeaderDrawer, HeaderStack } from '@/components/layout/header';

export default function GuestScreen() {
  const { colorScheme } = useColorScheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [cartItemCount, setCartItemCount] = useState(3);

  const handleCartPress = () => {
    console.log('Navigate to cart');
  };

  const renderRestaurantCard = ({ item }: { item: any }) => (
    <TouchableOpacity className="mr-4" onPress={() => router.push('/')}>
      <Card className="w-72 overflow-hidden">
        <View className="relative">
          <Image
            source={{ uri: item.image }}
            className="h-32 w-full"
            resizeMode="cover"
          />
          {item.discount && (
            <View className="absolute top-2 left-2 bg-red-500 px-2 py-1 rounded-lg">
              <Text className="text-white text-xs font-bold">{item.discount}</Text>
            </View>
          )}
          <TouchableOpacity className="absolute top-2 right-2 p-1 bg-white/80 rounded-full">
            <Heart size={16} color="red" />
          </TouchableOpacity>
        </View>
        <CardContent className="p-3">
          <View className="flex-row items-center justify-between mb-1">
            <Text className="font-semibold text-base flex-1" numberOfLines={1}>
              {item.name}
            </Text>
            <View className="flex-row items-center">
              <Star size={14} fill="#FFD700" color="#FFD700" />
              <Text className="text-sm font-medium ml-1">{item.rating}</Text>
              <Text className="text-xs text-muted-foreground ml-1">({item.reviewCount})</Text>
            </View>
          </View>
          <Text className="text-sm text-muted-foreground mb-2">{item.cuisine}</Text>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <Clock size={12} color="#666" />
              <Text className="text-xs text-muted-foreground ml-1">{item.deliveryTime} phút</Text>
            </View>
            <View className="flex-row items-center">
              <MapPin size={12} color="#666" />
              <Text className="text-xs text-muted-foreground ml-1">{item.address}</Text>
            </View>
          </View>
          {item.specialOffer && (
            <Text className="text-xs text-green-600 font-medium mt-2">{item.specialOffer}</Text>
          )}
        </CardContent>
      </Card>
    </TouchableOpacity>
  );

  const renderCategory = ({ item }: { item: any }) => (
    <TouchableOpacity className="items-center mr-4">
      <View className="w-16 h-16 rounded-full bg-muted items-center justify-center mb-2">
        <Text className="text-2xl">{item.icon}</Text>
      </View>
      <Text className="text-xs text-center font-medium" numberOfLines={1}>
        {item.name}
      </Text>
      <Text className="text-xs text-muted-foreground">({item.count})</Text>
    </TouchableOpacity>
  );

  return (
    <>
      <HeaderDrawer
        position="right"
        icon={ShoppingCart}
        action={() => router.push('/(customer)/cart')}
      >
        <SearchBarHolder
          placeholder="Tìm nhà hàng, món ăn..."
          onPress={() => router.push('/(shared)/search')}
        />
      </HeaderDrawer>
      {/*<HeaderStack*/}
      {/*  position="sides"*/}
      {/*  iconLeft={Menu}*/}
      {/*  iconLeftAction={() => router.push('/(test)/home')}*/}
      {/*  iconRight={ShoppingCart}*/}
      {/*  iconRightAction={() => router.push('/')}*/}
      {/*>*/}
      {/*  <SearchBarHolder*/}
      {/*    placeholder="Tìm nhà hàng, món ăn..."*/}
      {/*    onPress={() => router.push('/')}*/}
      {/*  />*/}
      {/*</HeaderStack>*/}
      {/*<HeaderStack*/}
      {/*  position="sides"*/}
      {/*  iconLeft={Menu}*/}
      {/*  iconLeftAction={toggleDrawer}*/}
      {/*  iconRight={Search}*/}
      {/*  iconRightAction={() => console.log('Search')}*/}
      {/*>*/}
      {/*  <View className="flex-1"></View>*/}
      {/*</HeaderStack>*/}
      <ScrollView className="flex-1 bg-background">
        {/* Tiêu đề lớn kiểu iOS 18 */}
        <View className="px-5 pt-2 pb-4">
          <Text className="text-4xl font-bold text-foreground tracking-tight">Khám phá</Text>
          <Text className="text-base text-muted-foreground mt-1">Hương vị Việt Nam đích thực</Text>
        </View>

        {/* Quick Actions với thiết kế iOS 18 */}
        <View className="px-4 mb-8">
          <Text className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 px-1">
            🚀 Dịch vụ nhanh
          </Text>
          <Card className="border-0 shadow-sm bg-card/50 backdrop-blur-sm">
            <CardContent className="p-5">
              <View className="flex-row justify-between">
                <TouchableOpacity className="items-center flex-1" onPress={() => console.log('Navigate to create-reservation')}>
                  <View className="w-16 h-16 rounded-2xl bg-blue-100 items-center justify-center mb-3 shadow-sm">
                    <Text className="text-2xl">📅</Text>
                  </View>
                  <Text className="text-sm font-medium text-center text-foreground">Đặt bàn</Text>
                </TouchableOpacity>

                <TouchableOpacity className="items-center flex-1" onPress={() => console.log('Navigate to cart')}>
                  <View className="w-16 h-16 rounded-2xl bg-green-100 items-center justify-center mb-3 shadow-sm">
                    <Text className="text-2xl">🍽️</Text>
                  </View>
                  <Text className="text-sm font-medium text-center text-foreground">Gọi món</Text>
                </TouchableOpacity>

                <TouchableOpacity className="items-center flex-1" onPress={() => console.log('Navigate to promotions')}>
                  <View className="w-16 h-16 rounded-2xl bg-purple-100 items-center justify-center mb-3 shadow-sm">
                    <Text className="text-2xl">🏆</Text>
                  </View>
                  <Text className="text-sm font-medium text-center text-foreground">Ưu đãi</Text>
                </TouchableOpacity>

                <TouchableOpacity className="items-center flex-1" onPress={() => console.log('Navigate to history')}>
                  <View className="w-16 h-16 rounded-2xl bg-yellow-100 items-center justify-center mb-3 shadow-sm">
                    <Text className="text-2xl">📊</Text>
                  </View>
                  <Text className="text-sm font-medium text-center text-foreground">Lịch sử</Text>
                </TouchableOpacity>
              </View>
            </CardContent>
          </Card>
        </View>

        {/* Recent Bookings với thiết kế iOS 18 */}
        <View className="px-4 mb-8">
          <Text className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 px-1">
            📅 Đặt bàn gần đây
          </Text>
          <Card className="border-0 shadow-sm bg-card/50 backdrop-blur-sm">
            <CardContent className="p-5">
              <View className="flex-row items-center">
                <View className="w-14 h-14 rounded-2xl bg-muted items-center justify-center mr-4 shadow-sm">
                  <Text className="text-2xl">🍽️</Text>
                </View>
                <View className="flex-1">
                  <Text className="font-semibold text-base text-foreground mb-1">Nhà Hàng Hương Việt</Text>
                  <Text className="text-sm text-muted-foreground mb-1">Hôm nay, 19:00 • 2 người</Text>
                  <View className="flex-row items-center">
                    <View className="w-2 h-2 bg-green-500 rounded-full mr-2" />
                    <Text className="text-xs text-green-600 font-medium">Đã xác nhận</Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => console.log('Navigate to reservations')}>
                  <View className="px-4 py-2 bg-primary rounded-xl">
                    <Text className="text-primary-foreground text-sm font-medium">Chi tiết</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </CardContent>
          </Card>
        </View>

        {/* Footer spacing */}
        <View className="h-8" />
      </ScrollView>
    </>
  );
}
