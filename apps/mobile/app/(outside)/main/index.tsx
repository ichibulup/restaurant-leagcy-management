import React, { useMemo, useState } from 'react';
import { FlatList, Image, Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Calendar,
  ChevronDown,
  Flame,
  Gift,
  MapPin,
  Search,
  ShoppingBag,
  ShoppingCart,
  Store,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react-native';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { SearchBarHolder } from '@/components/element/search-bar';
import { HeaderDrawer } from '@/components/layout/header';
import { Blank, Indicator } from '@/components/layout/indicator';
import { ReservationSummaryCard, RestaurantCard } from '@/components/auth-old/temp';
import {
  useGetMenuItemsQuery,
  useGetAllRestaurantsQuery,
  useGetMyReservationsQuery,
} from '@/state/api';
import { useUser } from '@/hooks/use-user';
import {
  MenuItemDataColumn,
  Reservation,
  ReservationStatus,
  Restaurant,
  RestaurantStatus,
} from '@/lib/interfaces';
import {
  getArrayData,
  getHomeQuickActions,
  getRecordValue,
  getReservationDate,
  getReservationId,
  getReservationPartySize,
  getReservationStatusValue,
  getReservationTableNumber,
  toTimestamp,
  toStringValue,
} from '@/lib/utils/formatters';
import {
  getHomeQuickActionIcon,
  getRestaurantStatusLabel,
  getRestaurantStatusVariant,
  getReservationStatusLabelCustomer,
  getReservationStatusVariant,
  normalizeReservationStatus,
} from '@/lib/utils/renderers';
import { format } from 'date-fns';
import { Icon } from '@/components/ui/icon';
import { MenuItemCard } from '@/components/element/menu';

type ReservationRecord = Partial<Reservation> & Record<string, unknown>;

export default function MainScreen() {
  const router = useRouter();
  const { user } = useUser();

  const { data: restaurantData, isLoading: isRestaurantsLoading } = useGetAllRestaurantsQuery({});
  const { data: menuItemsData, isLoading: isMenuItemsLoading } = useGetMenuItemsQuery({
    isFeatured: true,
  });
  const { data: reservationsData, isLoading: isReservationsLoading } = useGetMyReservationsQuery(
    { customerId: user?.id },
    { skip: !user?.id }
  );

  const [selectedItem, setSelectedItem] = useState<MenuItemDataColumn | null>(null);
  const quickActions = useMemo(() => getHomeQuickActions(), []);
  const restaurants = useMemo(() => getArrayData<Restaurant>(restaurantData), [restaurantData]);
  const menuItems = useMemo(() => getArrayData<MenuItemDataColumn>(menuItemsData), [menuItemsData]);
  const reservations = useMemo(
    () => getArrayData<ReservationRecord>(reservationsData),
    [reservationsData]
  );

  const featuredRestaurants = useMemo(() => {
    const sorted = [...restaurants].sort((a, b) => {
      const aActive = a.status === RestaurantStatus.active;
      const bActive = b.status === RestaurantStatus.active;
      if (aActive !== bActive) return aActive ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    return sorted.slice(0, 6);
  }, [restaurants]);

  const popularMenuItems = useMemo(() => {
    const items = menuItems.filter((item) => item.isAvailable);
    return items
      .sort((a, b) => {
        const featuredDiff = Number(b.isFeatured) - Number(a.isFeatured);
        if (featuredDiff !== 0) return featuredDiff;
        return (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
      })
      .slice(0, 6);
  }, [menuItems]);

  const upcomingReservation = useMemo(() => {
    if (!reservations.length) return null;
    const active = reservations.filter((reservation) => {
      const status = normalizeReservationStatus(getReservationStatusValue(reservation));
      if (!status) return false;
      return (
        status !== ReservationStatus.cancelled &&
        status !== ReservationStatus.completed &&
        status !== ReservationStatus.noShow
      );
    });

    if (!active.length) return null;

    const sorted = [...active].sort(
      (a, b) => toTimestamp(getReservationDate(a)) - toTimestamp(getReservationDate(b))
    );

    return sorted[0] ?? null;
  }, [reservations]);

  const reservationStatus = upcomingReservation
    ? normalizeReservationStatus(getReservationStatusValue(upcomingReservation))
    : null;
  const reservationDateValue = upcomingReservation ? getReservationDate(upcomingReservation) : null;
  const reservationDate = reservationDateValue
    ? new Date(reservationDateValue as string | number | Date)
    : null;
  const reservationDateLabel =
    reservationDate && !Number.isNaN(reservationDate.getTime())
      ? format(reservationDate, 'dd/MM/yyyy')
      : null;
  const reservationTimeLabel =
    reservationDate && !Number.isNaN(reservationDate.getTime())
      ? format(reservationDate, 'HH:mm')
      : null;

  const reservationRestaurantRecord =
    upcomingReservation?.restaurant && typeof upcomingReservation.restaurant === 'object'
      ? (upcomingReservation.restaurant as Record<string, unknown>)
      : null;
  const reservationRestaurantName = reservationRestaurantRecord
    ? toStringValue(getRecordValue(reservationRestaurantRecord, 'name'))
    : null;

  const reservationTable = upcomingReservation
    ? getReservationTableNumber(upcomingReservation)
    : null;
  const reservationPartySize = upcomingReservation
    ? getReservationPartySize(upcomingReservation)
    : null;
  const reservationId = upcomingReservation ? getReservationId(upcomingReservation) : null;

  return (
    <>
      <HeaderDrawer icon={ShoppingCart} action={() => router.push('/(customer)/cart')}>
        <SearchBarHolder
          placeholder="Tìm nhà hàng, món ăn..."
          onPress={() => router.push('/(shared)/search')}
        />
      </HeaderDrawer>

      <ScrollView className="flex-1 bg-background" contentContainerClassName="pb-8">
        <View className="my-4 px-4">
          <View className="relative overflow-hidden rounded-2xl bg-slate-900">
            <Image
              source={{
                uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAWsQTj6RUYgEhEIJ-6E_CsuWi-aaBNHaUgF-LBAKgp44cwjj2P849tpGt3hM9pcZj8y4ZMOOOidlJm5VE1_tbSaD9nbVgvn8zFu55gK5P9Le0qZ2vj1dmQWZAIqOy4iJVz8qlVwI6mhiiCe4bOIJ0kl44LGQw4UHuOqR6MKWkOEcuDVqOvzjZTkOjNo_NMakce4lzQDl6PCJLFYIMwmn7z1wDLvo97tA0L7NGE6Hs2EV5lk9FD3nJWusFImnpemPgQ03lN8ngGDjc',
              }}
              className="h-40 w-full"
              resizeMode="cover"
            />
            <View className="absolute inset-0 bg-black/40" />
            <View className="absolute inset-0 justify-center p-5">
              <Text className="w-24 bg-primary px-2 py-1 text-[10px] font-extrabold text-primary-foreground">
                NEW FEATURE
              </Text>
              <Text
                numberOfLines={1}
                className="mt-2 text-xl font-extrabold leading-tight text-white">
                Bữa ăn ngon & Nguyên liệu tươi giao tận nơi
              </Text>
              <Text numberOfLines={1} className="mb-4 mt-1 text-xs text-slate-200">
                Nguyên liệu chất lượng và món ăn chuẩn đầu bếp từ các nhà hàng địa phương, giao hàng
                trong phút chốc.
              </Text>
              <Button onPress={() => router.push('/(shared)/menu' as any)}>
                <Text>Đặt hàng ngay</Text>
              </Button>
            </View>
          </View>
        </View>

        <View className="mt-4 px-4">
          <View className="flex-row justify-between">
            {quickActions.slice(0, 5).map((action) => (
              <Pressable
                key={action.key}
                onPress={() => router.push(action.route as any)}
                className="flex-1 items-center gap-2">
                <View
                  className={`size-14 items-center justify-center rounded-2xl ${action.color} border border-border/60`}>
                  <Icon as={getHomeQuickActionIcon(action.key)} size={24} />
                </View>
                <Text className="text-center text-[11px] font-bold">{action.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View className="mt-6 px-4">
          <View className="flex-row rounded-xl bg-muted/60 p-1">
            <Pressable className="flex-1 rounded-lg bg-background py-2 shadow-sm">
              <Text className="text-center text-sm font-bold text-primary">Nhà hàng</Text>
            </Pressable>
            <Pressable className="flex-1 rounded-lg py-2">
              <Text className="text-center text-sm font-bold text-muted-foreground">
                Nguyên liệu
              </Text>
            </Pressable>
          </View>
        </View>

        <View className="mt-6 hidden">
          <View className="flex-row items-center justify-between px-4">
            <View className="flex-row items-center gap-2">
              <Store className="text-primary" size={18} />
              <Text className="text-lg font-extrabold">Top Picks for You</Text>
            </View>
            <Pressable onPress={() => router.push('/(shared)/menu' as any)}>
              <Text className="text-sm font-bold text-primary">See All</Text>
            </Pressable>
          </View>
          {isRestaurantsLoading ? (
            <View className="mt-4 px-4">
              <Indicator />
            </View>
          ) : featuredRestaurants.length === 0 ? (
            <View className="px-4">
              <Blank
                icon={MapPin}
                title="Chua co nha hang"
                description="Danh sach nha hang se duoc cap nhat som."
                className="py-8"
              />
            </View>
          ) : (
            <FlatList
              data={featuredRestaurants}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingHorizontal: 16 }}
              renderItem={({ item }) => (
                <View className="mr-4 w-72">
                  <RestaurantCard
                    name={item.name}
                    address={item.address}
                    description={item.description}
                    imageUrl={item.coverUrl || item.logoUrl}
                    statusLabel={getRestaurantStatusLabel(item.status)}
                    statusVariant={getRestaurantStatusVariant(item.status)}
                    onPress={() => router.push('/(shared)/menu' as any)}
                  />
                </View>
              )}
            />
          )}
        </View>

        <Card className="m-4 p-0">
          <CardContent className="flex-row items-center gap-4 p-4">
            <View className="size-12 items-center justify-center rounded-xl bg-primary">
              <Icon as={ShoppingBag} className="text-primary-foreground" size={20} />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-bold">Cần mua nguyên liệu?</Text>
              <Text className="text-xs text-muted-foreground">Giao tận nơi.</Text>
            </View>
            <Button onPress={() => router.push('/(shared)/menu')}>
              <Text>Mua ngay</Text>
            </Button>
          </CardContent>
        </Card>

        <View className="">
          <View className="m-4 flex-row items-center gap-2">
            {/*<Flame className="text-primary" size={18} />*/}
            <Text className="text-lg font-extrabold">Món ăn phổ biến</Text>
          </View>
          {isMenuItemsLoading ? (
            <Indicator />
          ) : popularMenuItems.length === 0 ? (
            <Blank
              icon={UtensilsCrossed}
              title="Chua co mon an"
              description="Thuc don se duoc cap nhat som."
              className="py-8"
            />
          ) : (
            <FlatList
              data={popularMenuItems}
              horizontal
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ gap: 16, paddingHorizontal: 16 }}
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => (
                <View className="w-48">
                  <MenuItemCard
                    item={item}
                    onSelectItem={setSelectedItem}
                    selectedItem={selectedItem}
                  />
                </View>
              )}
              ListEmptyComponent={
                <Blank
                  icon={Utensils}
                  title="Không tìm thấy món ăn"
                  description="Thử thay đổi bộ lọc hoặc tìm kiếm khác."
                  className="py-12"
                />
              }
            />
          )}
        </View>

        <View className="mt-6 px-4">
          <View className="mb-3 flex-row items-center gap-2">
            <Calendar className="text-primary" size={18} />
            <Text className="text-lg font-extrabold">Đặt bàn gần đây</Text>
          </View>
          {isReservationsLoading ? (
            <Indicator />
          ) : !user ? (
            <Blank
              icon={Calendar}
              title="Dang nhap de xem dat ban"
              description="Ban can dang nhap de xem lich su dat ban."
              className="py-8"
            />
          ) : !upcomingReservation ? (
            <View className="gap-4 rounded-2xl bg-muted/60 p-5">
              <Text className="text-base font-semibold">Chưa đặt bàn</Text>
              <Text className="text-sm text-muted-foreground">
                Đặt bàn trước để giữ chỗ và được phục vụ nhanh hơn.
              </Text>
              <Button onPress={() => router.push('/(customer)/reservation/new' as any)}>
                <Text>Đặt bàn ngay</Text>
              </Button>
            </View>
          ) : (
            <ReservationSummaryCard
              restaurantName={reservationRestaurantName || 'Nha hang'}
              statusLabel={
                reservationStatus ? getReservationStatusLabelCustomer(reservationStatus) : undefined
              }
              statusVariant={
                reservationStatus ? getReservationStatusVariant(reservationStatus) : undefined
              }
              dateLabel={reservationDateLabel}
              timeLabel={reservationTimeLabel}
              partySize={reservationPartySize}
              tableNumber={reservationTable as any}
              onDetail={() =>
                reservationId
                  ? router.push(`/(customer)/reservation/${reservationId}` as any)
                  : router.push('/(main)/reservation' as any)
              }
              onOrder={() => router.push('/(shared)/menu' as any)}
            />
          )}
        </View>

        <View className="h-8" />
      </ScrollView>
    </>
  );
}
