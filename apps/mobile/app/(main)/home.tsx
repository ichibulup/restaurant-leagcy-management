import React, { useMemo } from 'react';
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
  UtensilsCrossed,
} from 'lucide-react-native';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { SearchBarHolder } from '@/components/element/search-bar';
import { HeaderDrawer } from '@/components/layout/header';
import { Blank, Indicator } from '@/components/layout/indicator';
import { ReservationSummaryCard, RestaurantCard } from '@/components/auth-old/temp';
import {
  useGetAllMenuItemsQuery,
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
} from 'lib/interfaces';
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

type ReservationRecord = Partial<Reservation> & Record<string, unknown>;

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useUser();

  const { data: restaurantData, isLoading: isRestaurantsLoading } = useGetAllRestaurantsQuery({});
  const { data: menuItemsData, isLoading: isMenuItemsLoading } = useGetAllMenuItemsQuery();
  const { data: reservationsData, isLoading: isReservationsLoading } = useGetMyReservationsQuery(
    { customerId: user?.id },
    { skip: !user?.id }
  );

  const quickActions = useMemo(() => getHomeQuickActions(), []);
  const restaurants = useMemo(() => getArrayData<Restaurant>(restaurantData), [restaurantData]);
  const menuItems = useMemo(
    () => getArrayData<MenuItemDataColumn>(menuItemsData),
    [menuItemsData]
  );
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
  const reservationDateLabel = reservationDate && !Number.isNaN(reservationDate.getTime())
    ? format(reservationDate, 'dd/MM/yyyy')
    : null;
  const reservationTimeLabel = reservationDate && !Number.isNaN(reservationDate.getTime())
    ? format(reservationDate, 'HH:mm')
    : null;

  const reservationRestaurantRecord =
    upcomingReservation?.restaurant && typeof upcomingReservation.restaurant === 'object'
      ? (upcomingReservation.restaurant as Record<string, unknown>)
      : null;
  const reservationRestaurantName = reservationRestaurantRecord
    ? toStringValue(getRecordValue(reservationRestaurantRecord, 'name'))
    : null;

  const reservationTable = upcomingReservation ? getReservationTableNumber(upcomingReservation) : null;
  const reservationPartySize = upcomingReservation ? getReservationPartySize(upcomingReservation) : null;
  const reservationId = upcomingReservation ? getReservationId(upcomingReservation) : null;

  return (
    <>
      <HeaderDrawer icon={ShoppingCart} action={() => router.push('/(customer)/cart')}>
        <SearchBarHolder
          placeholder="Tìm nhà hàng, món ăn..."
          onPress={() => router.push('/(shared)/search')}
        />
      </HeaderDrawer>
      <View className="bg-background">
        <View className="px-4 pt-4 pb-2">
          <View className="flex-row items-center justify-between mb-4">
            <Pressable className="flex-row items-center gap-2">
              <View className="size-8 items-center justify-center rounded-full bg-primary/10">
                <MapPin className="text-primary" size={16} />
              </View>
              <View>
                <Text className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">
                  Giao toi
                </Text>
                <View className="flex-row items-center gap-1">
                  <Text className="text-sm font-bold">Ho Chi Minh City</Text>
                  <ChevronDown className="text-muted-foreground" size={14} />
                </View>
              </View>
            </Pressable>
            <View className="flex-row gap-2">
              <Pressable
                onPress={() => router.push('/(shared)/notifications' as any)}
                className="size-10 items-center justify-center rounded-full bg-muted/60"
              >
                <Gift className="text-foreground" size={18} />
              </Pressable>
              <Pressable className="size-10 items-center justify-center rounded-full bg-muted/60 overflow-hidden">
                <Image
                  source={{
                    uri:
                      'https://lh3.googleusercontent.com/aida-public/AB6AXuDftXrZeuew7l6aecvj1xUP-t6bEK4x4frAr2glHRfDm3kicw3X7J3KzAC8TZLDR2NL_6jkQpQqk49U9rBgMdHlY2sjhlysBaTiiUuEKRQDxfUj7F1whWXEIdXSTQTq4qjC4D-YNsUKzNugKCeXOI7C_BQ2TKHnycSGIKEIY1BHRQ_jHqFZrqD2-zGcBltH6-q2K2KAdYYFF0Fuf8JHG62sKAhiwChnl86oZq8pv897d09gZtBXhlatpzPG4uDaXmt552FAr-vL-9k',
                  }}
                  className="h-full w-full"
                  resizeMode="cover"
                />
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      <ScrollView className="flex-1 bg-background" contentContainerClassName="pb-8">
        <View className="px-4 mt-4">
          <View className="flex-row justify-between">
            {quickActions.slice(0, 5).map((action) => (
              <Pressable
                key={action.key}
                onPress={() => router.push(action.route as any)}
                className="flex-1 items-center gap-2"
              >
                <View
                  className={`size-14 items-center justify-center rounded-2xl ${action.color} border border-border/60`}
                >
                  {React.createElement(getHomeQuickActionIcon(action.key), {
                    size: 22,
                    className: 'text-foreground',
                  })}
                </View>
                <Text className="text-[11px] font-bold text-center">{action.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View className="mt-6 px-4">
          <View className="relative overflow-hidden rounded-2xl bg-slate-900">
            <Image
              source={{
                uri:
                  'https://lh3.googleusercontent.com/aida-public/AB6AXuAWsQTj6RUYgEhEIJ-6E_CsuWi-aaBNHaUgF-LBAKgp44cwjj2P849tpGt3hM9pcZj8y4ZMOOOidlJm5VE1_tbSaD9nbVgvn8zFu55gK5P9Le0qZ2vj1dmQWZAIqOy4iJVz8qlVwI6mhiiCe4bOIJ0kl44LGQw4UHuOqR6MKWkOEcuDVqOvzjZTkOjNo_NMakce4lzQDl6PCJLFYIMwmn7z1wDLvo97tA0L7NGE6Hs2EV5lk9FD3nJWusFImnpemPgQ03lN8ngGDjc',
              }}
              className="h-40 w-full"
              resizeMode="cover"
            />
            <View className="absolute inset-0 bg-black/40" />
            <View className="absolute inset-0 p-5 justify-center">
              <Text className="bg-primary text-primary-foreground text-[10px] font-extrabold px-2 py-1 rounded-full w-24">
                NEW FEATURE
              </Text>
              <Text className="text-white text-xl font-extrabold leading-tight mt-2">
                Meal Kits for Lazy Cooks
              </Text>
              <Text className="text-slate-200 text-xs mt-1 mb-4">
                Pre-prepped ingredients delivered.
              </Text>
              <Button onPress={() => router.push('/(shared)/menu' as any)}>
                <Text>Order Now</Text>
              </Button>
            </View>
          </View>
        </View>

        <View className="mt-6 px-4">
          <View className="flex-row bg-muted/60 p-1 rounded-xl">
            <Pressable className="flex-1 py-2 rounded-lg bg-background shadow-sm">
              <Text className="text-center text-sm font-bold text-primary">
                Nha hang gan ban
              </Text>
            </Pressable>
            <Pressable className="flex-1 py-2 rounded-lg">
              <Text className="text-center text-sm font-bold text-muted-foreground">
                Nguyen lieu tuoi
              </Text>
            </Pressable>
          </View>
        </View>

        <View className="mt-6">
          <View className="px-4 flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <Store className="text-primary" size={18} />
              <Text className="text-lg font-extrabold">Top Picks for You</Text>
            </View>
            <Pressable onPress={() => router.push('/(shared)/menu' as any)}>
              <Text className="text-primary text-sm font-bold">See All</Text>
            </Pressable>
          </View>
          {isRestaurantsLoading ? (
            <View className="px-4 mt-4">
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

        <View className="mt-6 px-4">
          <View className="flex-row items-center gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <View className="size-12 items-center justify-center rounded-xl bg-primary">
              <ShoppingBag className="text-primary-foreground" size={20} />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-bold">Can mua nguyen lieu?</Text>
              <Text className="text-xs text-muted-foreground">
                Giam 20% cho don hang dau tien.
              </Text>
            </View>
            <Button onPress={() => router.push('/(shared)/menu' as any)}>
              <Text>Shop Now</Text>
            </Button>
          </View>
        </View>

        <View className="mt-6 px-4">
          <View className="flex-row items-center gap-2 mb-3">
            <Flame className="text-primary" size={18} />
            <Text className="text-lg font-extrabold">Popular Dishes</Text>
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
            <View className="flex-row flex-wrap justify-between">
              {popularMenuItems.slice(0, 6).map((item) => {
                const menuImage =
                  item.imageUrl || 'https://placehold.co/300x300';
                const priceLabel = item.price ? `${item.price}` : 'Lien he';

                return (
                  <View key={item.id} className="mb-4 w-[48%]">
                    <View className="relative overflow-hidden rounded-2xl bg-muted/60">
                      <Image
                        source={{ uri: menuImage }}
                        className="h-36 w-full"
                        resizeMode="cover"
                      />
                      <Pressable className="absolute bottom-2 right-2 size-8 items-center justify-center rounded-full bg-background shadow-sm">
                        <ShoppingCart className="text-primary" size={16} />
                      </Pressable>
                    </View>
                    <View className="mt-2">
                      <Text className="text-sm font-bold" numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text className="text-primary font-extrabold text-sm">{priceLabel}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        <View className="mt-6 px-4">
          <View className="flex-row items-center gap-2 mb-3">
            <Calendar className="text-primary" size={18} />
            <Text className="text-lg font-extrabold">Dat ban gan day</Text>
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
            <View className="rounded-2xl bg-muted/60 p-5 gap-4">
              <Text className="text-base font-semibold">Chua co dat ban</Text>
              <Text className="text-sm text-muted-foreground">
                Dat ban truoc de giu cho va duoc phuc vu nhanh hon.
              </Text>
              <Button onPress={() => router.push('/(customer)/reservation/new' as any)}>
                <Text>Dat ban ngay</Text>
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
