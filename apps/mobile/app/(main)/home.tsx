import React, { useMemo } from 'react';
import { FlatList, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Calendar,
  Flame,
  Gift,
  LayoutGrid,
  MapPin,
  ShoppingCart,
  Store,
  Users,
  UtensilsCrossed,
  Zap,
} from 'lucide-react-native';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { MenuItemCard } from '@/components/element/menu';
import { SearchBarHolder } from '@/components/element/search-bar';
import { HeaderDrawer } from '@/components/layout/header';
import { Blank, Indicator } from '@/components/layout/indicator';
import {
  CategoryTile,
  PromotionCard,
  QuickActionTile,
  ReservationSummaryCard,
  RestaurantCard,
  SectionHeader,
} from '@/components/auth-old/temp';
import {
  useGetAllCategoriesQuery,
  useGetAllMenuItemsQuery,
  useGetAllRestaurantsQuery,
  useGetMyReservationsQuery,
} from '@/state/api';
import { useUser } from '@/hooks/use-user';
import {
  Category,
  MenuItemDataColumn,
  Reservation,
  ReservationStatus,
  Restaurant,
  RestaurantStatus,
} from 'lib/interfaces';
import {
  getArrayData,
  getHomePromotions,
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
  const { data: categoryData, isLoading: isCategoriesLoading } = useGetAllCategoriesQuery({});
  const { data: menuItemsData, isLoading: isMenuItemsLoading } = useGetAllMenuItemsQuery();
  const { data: reservationsData, isLoading: isReservationsLoading } = useGetMyReservationsQuery(
    { customerId: user?.id },
    { skip: !user?.id }
  );

  const promotions = useMemo(() => getHomePromotions(), []);
  const quickActions = useMemo(() => getHomeQuickActions(), []);
  const restaurants = useMemo(() => getArrayData<Restaurant>(restaurantData), [restaurantData]);
  const categories = useMemo(() => getArrayData<Category>(categoryData), [categoryData]);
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

  const displayCategories = useMemo(
    () =>
      categories
        .filter((category) => category.isActive !== false)
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
        .slice(0, 8),
    [categories]
  );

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
      <ScrollView className="flex-1 bg-background" contentContainerClassName="pb-8">
        <View className="px-4 pt-4">
          <SectionHeader
            title="Dịch vụ nhanh"
            icon={Zap}
            variant="muted"
            className="mb-3"
          />
          <Card className="border-0 shadow-sm bg-card/50">
            <CardContent className="p-5">
              <View className="flex-row justify-between">
                {quickActions.map((action) => (
                  <QuickActionTile
                    key={action.key}
                    icon={getHomeQuickActionIcon(action.key)}
                    label={action.label}
                    colorClassName={action.color}
                    onPress={() => router.push(action.route as any)}
                  />
                ))}
              </View>
            </CardContent>
          </Card>
        </View>

        <View className="mt-6">
          <View className="px-4">
            <SectionHeader
              title="Ưu đãi đặc biệt"
              icon={Gift}
              variant="muted"
              className="mb-3"
              actionLabel="Xem thêm"
              onAction={() => router.push('/(shared)/notifications' as any)}
            />
          </View>
          <FlatList
            data={promotions}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingHorizontal: 16 }}
            renderItem={({ item }) => (
              <View className="mr-4">
                <PromotionCard
                  title={item.title}
                  subtitle={item.subtitle}
                  colorClassName={item.color}
                />
              </View>
            )}
          />
        </View>

        <View className="mt-8 px-4">
          <SectionHeader
            title="Danh mục"
            icon={LayoutGrid}
            variant="muted"
            className="mb-3"
            actionLabel="Xem tất cả"
            onAction={() => router.push('/(shared)/menu' as any)}
          />
          {isCategoriesLoading ? (
            <Indicator />
          ) : displayCategories.length === 0 ? (
            <Blank
              icon={MapPin}
              title="Chưa có danh mục"
              description="Danh mục món ăn sẽ được cập nhật sớm."
              className="py-8"
            />
          ) : (
            <FlatList
              data={displayCategories}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <CategoryTile
                  title={item.name}
                  imageUrl={item.imageUrl}
                  icon={UtensilsCrossed}
                  onPress={() => router.push('/(shared)/menu' as any)}
                />
              )}
            />
          )}
        </View>

        <View className="mt-8">
          <View className="px-4">
            <SectionHeader
              title="Nhà hàng nổi bật"
              icon={Store}
              variant="muted"
              className="mb-3"
              actionLabel="Xem thực đơn"
              onAction={() => router.push('/(shared)/menu' as any)}
            />
          </View>
          {isRestaurantsLoading ? (
            <Indicator />
          ) : featuredRestaurants.length === 0 ? (
            <View className="px-4">
              <Blank
                icon={MapPin}
                title="Chưa có nhà hàng"
                description="Danh sách nhà hàng sẽ được cập nhật sớm."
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
                <RestaurantCard
                  name={item.name}
                  address={item.address}
                  description={item.description}
                  imageUrl={item.coverUrl || item.logoUrl}
                  statusLabel={getRestaurantStatusLabel(item.status)}
                  statusVariant={getRestaurantStatusVariant(item.status)}
                  onPress={() => router.push('/(shared)/menu' as any)}
                />
              )}
            />
          )}
        </View>

        <View className="mt-8 px-4">
          <SectionHeader
            title="Món ngon hôm nay"
            icon={Flame}
            variant="muted"
            className="mb-3"
            actionLabel="Xem tất cả"
            onAction={() => router.push('/(shared)/menu' as any)}
          />
          {isMenuItemsLoading ? (
            <Indicator />
          ) : popularMenuItems.length === 0 ? (
            <Blank
              icon={Users}
              title="Chưa có món ăn"
              description="Thực đơn sẽ được cập nhật sớm."
              className="py-8"
            />
          ) : (
            <FlatList
              data={popularMenuItems}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View className="w-64 mr-4">
                  <MenuItemCard item={item} onSelectItem={() => {}} selectedItem={null} />
                </View>
              )}
            />
          )}
        </View>

        <View className="mt-8 px-4">
          <SectionHeader
            title="Đặt bàn gần đây"
            icon={Calendar}
            variant="muted"
            className="mb-3"
            actionLabel="Xem tất cả"
            onAction={() => router.push('/(main)/reservation' as any)}
          />
          {isReservationsLoading ? (
            <Indicator />
          ) : !user ? (
            <Blank
              icon={Calendar}
              title="Đăng nhập để xem đặt bàn"
              description="Bạn cần đăng nhập để xem lịch sử đặt bàn."
              className="py-8"
            />
          ) : !upcomingReservation ? (
            <Card className="border-0 shadow-sm bg-card/50">
              <CardContent className="p-5 gap-4">
                <Text className="text-base font-semibold">Chưa có đặt bàn</Text>
                <Text className="text-sm text-muted-foreground">
                  Đặt bàn trước để giữ chỗ và được phục vụ nhanh hơn.
                </Text>
                <Button onPress={() => router.push('/(customer)/reservation/new' as any)}>
                  <Text>Đặt bàn ngay</Text>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <ReservationSummaryCard
              restaurantName={reservationRestaurantName || 'Nhà hàng'}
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
