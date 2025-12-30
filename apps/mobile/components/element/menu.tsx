// import { Image } from 'expo-image';
import React from 'react';
import { Image, View, TouchableOpacity, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Separator } from '@/components/ui/separator';
import {
  Star,
  Minus,
  Plus,
  Trash2,
  ShoppingCart,
  Clock,
  Flame,
} from 'lucide-react-native';
import { MenuItemDataColumn } from '@/constants/interfaces';
import { formatCurrency } from '@/lib/utils/formatters';
import { cn } from '@/lib/utils';
import type { CartItem } from '@/constants/interfaces';

interface MenuItemCardProps {
  item: MenuItemDataColumn;
  onSelectItem: (item: MenuItemDataColumn) => void;
  selectedItem: MenuItemDataColumn | null;
}

interface CartItemCardProps {
  item: CartItem;
  checked: boolean;
  onToggle: () => void;
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
};

const coerceNumber = (value: unknown) => {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

export function CartItemCard({
  item,
  checked,
  onToggle,
  onIncrease,
  onDecrease,
  onRemove,
}: CartItemCardProps) {
  const unitPriceValue = coerceNumber(item.unitPrice);
  const totalPriceValue = unitPriceValue * item.quantity;

  return (
    <View className="flex-row items-center gap-4">
      <View className="">
        <Checkbox checked={checked} onCheckedChange={onToggle} />
      </View>
      {/*<Image*/}
      {/*  source={item.itemImage ? { uri: item.itemImage } : require('@/public/avatar/shadcn.jpg')}*/}
      {/*  className="mr-3 h-20 w-20 rounded-md"*/}
      {/*/>*/}
      <View className="h-12 w-12 overflow-hidden rounded-md bg-muted">
        <Image
          source={{
            uri: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
          }}
          className="h-full w-full"
        />
      </View>
      <View className="flex-1">
        <Text className="mb-1 font-medium">{item.itemName || 'Món ăn'}</Text>
        <View className="flex-row justify-between">
          <Text className="text-sm text-muted-foreground">
            {unitPriceValue.toLocaleString('vi-VN')}₫
          </Text>

          <View className="flex-row items-center rounded-sm border border-border">
            <Pressable onPress={onDecrease} className="px-1 border-r border-border">
              <Icon as={Minus} size={12} />
            </Pressable>
            <Text className="w-8 text-center text-xs font-semibold">{item.quantity}</Text>
            <Pressable onPress={onIncrease} className="px-1 border-l border-border">
              <Icon as={Plus} size={12} />
            </Pressable>
          </View>
        </View>
        {/*{note && (*/}
        {/*  <Text className="mt-1 text-xs italic text-muted-foreground">Ghi chú: {String(note)}</Text>*/}
        {/*)}*/}
        {item.specialInstructions && (
          <Text className="mb-2 text-xs text-muted-foreground">{item.specialInstructions}</Text>
        )}
      </View>
      <View className="items-end gap-2">
        <View className="flex-row items-center">
          <Pressable onPress={onRemove}>
            <Icon as={Trash2} size={16} className="text-destructive" />
          </Pressable>
        </View>
        <Text className="font-semibold">{totalPriceValue.toLocaleString('vi-VN')}₫</Text>
      </View>
    </View>
  );
}

export function MenuItemCard({ item, onSelectItem }: MenuItemCardProps) {
  const router = useRouter();
  const priceValue = typeof item.price === 'string' ? parseFloat(item.price) : Number(item.price);

  return (
    <Pressable onPress={() => router.push(`/(shared)/menu-item/${item.id}`)}>
      <Card className="flex-1 gap-2 overflow-hidden pb-2 pt-0">
        {/* Image Section */}
        <CardHeader className="relative aspect-[4/3] w-full overflow-hidden bg-muted p-0">
          {item.imageUrl ? (
            <Image source={{ uri: item.imageUrl }} className="h-full w-full object-cover" />
          ) : (
            <Image
              source={require('../../public/element/2.png')}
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
          {/*<TouchableOpacity className="absolute right-2 top-2 h-8 w-8 items-center justify-center rounded-full bg-white/80 shadow-sm backdrop-blur-md">*/}
          {/*  <Heart size={12} />*/}
          {/*</TouchableOpacity>*/}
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

          {/*<Button*/}
          {/*  size="icon"*/}
          {/*  // variant="default"*/}
          {/*  // className="rounded-full"*/}
          {/*  disabled={!item.isAvailable}*/}
          {/*  onPress={() => onSelectItem(item)}>*/}
          {/*  <Icon as={ShoppingCart} size={16} className="text-background" />*/}
          {/*</Button>*/}
        </CardFooter>
      </Card>
    </Pressable>
  );
}

export function MenuItemOrder({
  name,
  price,
  quantity,
  note,
  total
}: {
  name: string;
  price: number | string;
  quantity: number;
  note?: string | null;
  total: number | string;
}) {
  return (
    <>
      <View className="flex-row gap-4">
        <View className="h-12 w-12 overflow-hidden rounded-md bg-muted">
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
            }}
            className="h-full w-full"
          />
        </View>
        <View className="mr-4 flex-1">
          <Text className="mb-1 font-medium">{name}</Text>
          <Text className="text-sm text-muted-foreground">Số lượng: {quantity}</Text>
          {note && (
            <Text className="mt-1 text-xs italic text-muted-foreground">
              Ghi chú: {String(note)}
            </Text>
          )}
        </View>
        <View className="items-end">
          <Text className="mb-1 text-sm text-muted-foreground">
            {price} x{' '}
            {quantity}
          </Text>
          <Text className="font-semibold">
            {total}
          </Text>
        </View>
        {/*<Text className="font-medium" numberOfLines={1}>*/}
        {/*  Burger Đặc Biệt*/}
        {/*</Text>*/}
        {/*<Text className="font-semibold text-primary">{formatCurrency({ value: '95000' })}</Text>*/}
      </View>

      {/*<React.Fragment key={item.id ?? String(index)}>*/}
      {/*  {index > 0 && <Separator />}*/}
      {/*  <View className="flex-row items-start justify-between">*/}
      {/*    <View className="mr-4 flex-1">*/}
      {/*      <Text className="mb-1 font-medium">{getOrderItemName(item)}</Text>*/}
      {/*      <Text className="text-sm text-muted-foreground">*/}
      {/*        Số lượng: {getOrderItemQuantity(item)}*/}
      {/*      </Text>*/}
      {/*      {item.specialInstructions && (*/}
      {/*        <Text className="mt-1 text-xs italic text-muted-foreground">*/}
      {/*          Ghi chú: {String(item.specialInstructions)}*/}
      {/*        </Text>*/}
      {/*      )}*/}
      {/*    </View>*/}
      {/*    <View className="items-end">*/}
      {/*      <Text className="mb-1 text-sm text-muted-foreground">*/}
      {/*        {formatCurrency({ value: getOrderItemUnitPrice(item) })} x{' '}*/}
      {/*        {getOrderItemQuantity(item)}*/}
      {/*      </Text>*/}
      {/*      <Text className="font-semibold">*/}
      {/*        {formatCurrency({ value: getOrderItemTotal(item) })}*/}
      {/*      </Text>*/}
      {/*    </View>*/}
      {/*  </View>*/}
      {/*</React.Fragment>*/}
    </>
  );
}

export function MenuItemCardX({ item, onSelectItem, selectedItem }: MenuItemCardProps) {
  // Chuyển đổi giá từ Decimal/String sang Number an toàn
  const priceValue = typeof item.price === 'string' ? parseFloat(item.price) : Number(item.price);

  return (
    <Card
      className={cn(
        'group overflow-hidden border-none pt-0 shadow-sm transition-all duration-300 ease-in-out',
        'hover:ring-1 hover:ring-professional-main' // hover:-translate-y-1 hover:shadow-xl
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
          <View className="items-center gap-1 text-professional-warning">
            <Icon as={Star} className="h-4 w-4 fill-current" />
            <Text>4.8</Text>
          </View>
        </View>
      </CardContent>

      <CardFooter className="items-center justify-between border-t pt-4">
        {/* Price & Action */}
        <View className="flex flex-col">
          {/*<Text className="text-xs text-muted-foreground leading-none mb-1">Giá từ</Text>*/}
          <Text className="mb-1 leading-none text-professional-danger line-through">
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
