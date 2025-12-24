// import { Image } from 'expo-image';
import React from 'react';
import { Image, View, TouchableOpacity, Pressable } from 'react-native';
import { useRouter } from 'expo-router'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Star, Heart, ShoppingCart, Utensils, Clock, Flame } from 'lucide-react-native';
import { MenuItemDataColumn } from '@/constants/interfaces';
import { formatCurrency } from '@/lib/utils/formatters';
import { cn } from '@/lib/utils';

interface MenuItemCardProps {
  item: MenuItemDataColumn
  onSelectItem: (item: MenuItemDataColumn) => void
  selectedItem: MenuItemDataColumn | null
}

export function MenuItemCard({ item, onSelectItem }: MenuItemCardProps) {
  const router = useRouter();
  const priceValue = typeof item.price === 'string' ? parseFloat(item.price) : Number(item.price);

  return (
    <Card className="flex-1 gap-2 overflow-hidden border-none bg-card pb-2 pt-0">
      {/* Image Section */}
      <Pressable onPress={() => router.push(`/(shared)/menu-item/${item.id}`)}>
        <CardHeader className="relative aspect-[4/3] w-full overflow-hidden bg-muted p-0">
          {item.imageUrl ? (
            <Image source={{ uri: item.imageUrl }} className="h-full w-full object-cover" />
          ) : (
            <Image
              source={require('../../public/element/1.png')}
              className="h-full w-full object-cover"
            />
          )}

          {/* Badges Overlay */}
          <View className="absolute left-2 top-2 flex-col gap-1">
            {item.isFeatured && (
              <Badge className="flex-row items-center border-none bg-professional-main px-2 py-0.5">
                <Star size={10} color="white" fill="white" className="mr-1" />
                <Text className="text-[8px] font-bold uppercase text-white">Phổ biến</Text>
              </Badge>
            )}
            {!item.isAvailable && (
              <Badge variant="destructive" className="">
                <Text className="text-[10px] uppercase">Hết món</Text>
              </Badge>
            )}
          </View>

          {/* Nút Heart nhỏ góc phải giống Web */}
          <TouchableOpacity className="absolute right-2 top-2 h-8 w-8 items-center justify-center rounded-full bg-white/80 shadow-sm backdrop-blur-md">
            <Heart size={12} />
          </TouchableOpacity>
        </CardHeader>

        <CardContent className="px-2">
          {/* Header: Name & Category */}
          <View className="mb-1 flex-row items-start justify-between gap-1">
            <Text numberOfLines={1} className="text-base font-bold text-foreground">
              {item.name}
            </Text>
            {/*<Text className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">*/}
            {/*  {item.category?.name || 'Món chính'}*/}
            {/*</Text>*/}
          </View>

          {/* Meta info (Preparation & Calories) */}
          <View className="flex-row items-center">
            {/*<View className="flex-row items-center gap-1">*/}
            {/*  <Clock size={12} color="#64748b" />*/}
            {/*  <Text className="text-[10px] text-muted-foreground">*/}
            {/*    {item.preparationTime || 15} min*/}
            {/*  </Text>*/}
            {/*</View>*/}
            {/*<View className="flex-row items-center gap-1">*/}
            {/*  <Flame size={12} color="#64748b" />*/}
            {/*  <Text className="text-[10px] text-muted-foreground">{item.calories || 0} kcal</Text>*/}
            {/*</View>*/}
            <View className="flex-row items-center gap-1 rounded">
              <Icon as={Star} size={12} fill="#ffab00" className="text-professional-warning" />
              <Text className="text-xs font-bold text-professional-warning">4.8</Text>
            </View>
          </View>
        </CardContent>
      </Pressable>

      {/* Price & Action Footer */}
      <CardFooter className="flex-row items-center justify-between border-t border-border p-2 pb-0">
        <View>
          {/* Discount Price (Optional) */}
          <Text className="mb-1 text-xs text-professional-danger line-through">
            {formatCurrency({ value: (priceValue * 1.2).toString(), currency: 'VND' })}
          </Text>
          <Text className="font-black text-primary">
            {formatCurrency({ value: priceValue.toString(), currency: 'VND' })}
          </Text>
        </View>

        <Button
          size="icon"
          // variant="default"
          // className="rounded-full"
          disabled={!item.isAvailable}
          onPress={() => onSelectItem(item)}>
          <Icon as={ShoppingCart} size={16} className="text-background" />
        </Button>
      </CardFooter>
    </Card>
  );
}

export function MenuItemCardX({ item, onSelectItem, selectedItem }: MenuItemCardProps) {
  // Chuyển đổi giá từ Decimal/String sang Number an toàn
  const priceValue = typeof item.price === "string" ? parseFloat(item.price) : Number(item.price)

  return (
    <Card
      className={cn(
        'group overflow-hidden border-none pt-0 shadow-sm transition-all duration-300 ease-in-out',
        'hover:ring-professional-main hover:ring-1' // hover:-translate-y-1 hover:shadow-xl
      )}>
      {/* Image Section */}
      <CardHeader className="relative aspect-[4/3] overflow-hidden bg-muted">

        <View className="absolute left-4 top-4 flex flex-col gap-2">
          {item.isFeatured && (
            <Badge className="bg-professional-main hover:bg-professional-sub">
              <Star className="h-4 w-4 fill-current" />
              <Text>Phổ biến</Text>
            </Badge>
          )}
          {!item.isAvailable && (
            <Badge variant="destructive">
              <Text>Hết món</Text>
            </Badge>
          )}
        </View>

        {/*<Button*/}
        {/*  size="icon"*/}
        {/*  variant="secondary"*/}
        {/*  className="absolute right-4 top-4 h-6 w-6 cursor-pointer rounded-full bg-foreground/90 opacity-0 shadow-sm backdrop-blur-sm transition-opacity group-hover:opacity-90">*/}
        {/*  <Icon as={Heart} className="text-professional-main h-4 w-4" />*/}
        {/*</Button>*/}
      </CardHeader>

      <CardContent className="px-6">
        {/* Category & Availability */}
        {/*<View className="mb-1 flex items-center justify-between">*/}
        {/*  <Text className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">*/}
        {/*    {item.category?.name || "Món chính"}*/}
        {/*  </Text>*/}
        {/*  <View className="flex items-center gap-1 text-xs text-amber-500 font-medium">*/}
        {/*    <Star className="h-3 w-3 fill-current" />*/}
        {/*    <Text>4.8</Text>*/}
        {/*  </View>*/}
        {/*</View>*/}

        {/* Name & Description */}
        <View className="mb-1 items-center justify-between">
          <CardTitle className="line-clamp-1 text-lg font-bold transition-colors group-hover:text-primary">
            {item.name}
          </CardTitle>
          <Text className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {item.category?.name || 'Món chính'}
          </Text>
        </View>

        {/* Description: 1 line truncate */}
        <Text className="mb-4 line-clamp-1 text-sm italic text-muted-foreground">
          {item.description || 'Hương vị truyền thống thơm ngon khó cưỡng...'}
        </Text>

        {/* Meta info */}
        <View className="items-center justify-between text-xs font-medium text-muted-foreground">
          <View className="items-center gap-4">
            <View className="items-center gap-1">
              <Icon as={Clock} className="h-4 w-4" />
              <Text>{item.preparationTime || 15} min</Text>
            </View>
            <View className="items-center gap-1">
              <Icon as={Flame} className="h-4 w-4" />
              <Text>{item.calories || 0} kcal</Text>
            </View>
          </View>
          <View className="text-professional-warning items-center gap-1">
            <Icon as={Star} className="h-4 w-4 fill-current" />
            <Text>4.8</Text>
          </View>
        </View>
      </CardContent>

      <CardFooter className="items-center justify-between border-t pt-4">
        {/* Price & Action */}
        <View className="flex flex-col">
          {/*<Text className="text-xs text-muted-foreground leading-none mb-1">Giá từ</Text>*/}
          <Text className="text-professional-danger mb-1 leading-none line-through">
            {formatCurrency({ value: '100000', currency: 'VND' })}
          </Text>
          <Text className="text-xl font-extrabold text-primary">
            {formatCurrency({ value: priceValue, currency: 'VND' })}
          </Text>
        </View>

        <View className="flex gap-2">
          <Button size="icon" className="" disabled={!item.isAvailable} onPress={() => {}}>
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </View>
      </CardFooter>
    </Card>
  );
}
