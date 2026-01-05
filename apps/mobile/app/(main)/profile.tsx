import React, { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Settings, Star } from 'lucide-react-native';

import { Card, CardContent } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { HeaderDrawer } from '@/components/layout/header';
import { AvatarProfile } from '@/components/element/avatar';
import {
  ProfileBookingItem,
  ProfileMenuRow,
  ProfileStatCard,
  QuickActionTile,
  SectionHeader,
} from '@/components/auth-old/temp';
import {
  formatCurrency,
  getProfileMenuSections,
  getProfileQuickActions,
  getProfileRecentBookings,
  getProfileStats,
  getUserName,
} from '@/lib/utils/formatters';
import {
  getProfileMenuIcon,
  getProfileQuickActionIcon,
  getReservationStatusLabelCustomer,
  getReservationStatusVariant,
} from '@/lib/utils/renderers';
import { useUser } from '@/hooks/use-user';

export default function ProfileScreen() {
  const { user } = useUser();

  const stats = useMemo(() => getProfileStats(), []);
  const quickActions = useMemo(() => getProfileQuickActions(), []);
  const menuSections = useMemo(() => getProfileMenuSections(), []);
  const recentBookings = useMemo(() => getProfileRecentBookings(), []);

  const handleRoute = (route?: string) => {
    if (!route) return;
    router.push(route as any);
  };

  return (
    <>
      <HeaderDrawer
        title={getUserName(user)}
        icon={Settings}
        action={() => router.push('/(settings)/general-setting')}
      />
      <View className="flex-1 bg-background">
        <ScrollView className="flex-1" contentContainerClassName="pb-24">
          <AvatarProfile text="Hội viên" icon={Star} />

          <View className="px-4 mt-4">
            <SectionHeader title="Thống kê" variant="base" className="mb-3" />
            <View className="flex-row gap-3 mb-3">
              <ProfileStatCard value={stats.totalBookings} label="Đặt bàn" />
              <ProfileStatCard value={stats.favoriteRestaurants} label="Yêu thích" />
            </View>
            <View className="flex-row gap-3">
              <ProfileStatCard
                value={formatCurrency({ value: stats.totalSpent })}
                label="Đã chi tiêu"
              />
              <ProfileStatCard value={stats.loyaltyPoints} label="Điểm tích lũy" />
            </View>
          </View>

          <View className="px-4 mt-6">
            <SectionHeader title="Tiện ích nhanh" variant="base" className="mb-3" />
            <View className="flex-row flex-wrap gap-y-4">
              {quickActions.map((action) => (
                <QuickActionTile
                  key={action.key}
                  icon={getProfileQuickActionIcon(action.key)}
                  label={action.label}
                  className="basis-1/4"
                  onPress={() => handleRoute(action.route)}
                />
              ))}
            </View>
          </View>

          <View className="px-4 mt-6">
            <SectionHeader
              title="Đặt bàn gần đây"
              subtitle="3 đặt bàn mới nhất"
              variant="base"
              className="mb-3"
              actionLabel="Xem tất cả"
              onAction={() => router.push('/(main)/reservation' as any)}
            />
            <Card className="border-0 shadow-sm bg-card/60">
              <CardContent className="p-3">
                {recentBookings.length === 0 ? (
                  <Text className="text-sm text-muted-foreground">Chưa có đặt bàn gần đây.</Text>
                ) : (
                  recentBookings.slice(0, 3).map((booking, index) => (
                    <ProfileBookingItem
                      key={booking.id}
                      booking={booking}
                      statusLabel={getReservationStatusLabelCustomer(booking.status)}
                      statusVariant={getReservationStatusVariant(booking.status)}
                      showDivider={index < 2}
                    />
                  ))
                )}
              </CardContent>
            </Card>
          </View>

          <View className="px-4 mt-6">
            <SectionHeader title="Tài khoản" variant="base" className="mb-3" />
            <Card className="border-0 bg-card/60">
              <CardContent className="p-0">
                {menuSections.account.map((row, idx) => (
                  <ProfileMenuRow
                    key={row.key}
                    icon={getProfileMenuIcon(row.key)}
                    title={row.label}
                    subtitle={row.subtitle}
                    onPress={row.route ? () => handleRoute(row.route) : undefined}
                    showDivider={idx < menuSections.account.length - 1}
                  />
                ))}
              </CardContent>
            </Card>
          </View>

          <View className="px-4 mt-6">
            <SectionHeader title="Hỗ trợ" variant="base" className="mb-3" />
            <Card className="border-0 bg-card/60">
              <CardContent className="p-0">
                {menuSections.support.map((row, idx) => (
                  <ProfileMenuRow
                    key={row.key}
                    icon={getProfileMenuIcon(row.key)}
                    title={row.label}
                    subtitle={row.subtitle}
                    onPress={row.route ? () => handleRoute(row.route) : undefined}
                    showDivider={idx < menuSections.support.length - 1}
                  />
                ))}
              </CardContent>
            </Card>
          </View>

          <View className="items-center mt-6">
            <Text className="text-[11px] text-muted-foreground">Waddles Restaurant v1.0.0</Text>
            <Text className="text-[11px] text-muted-foreground mt-0.5">
              © 2024 Waddles. All rights reserved.
            </Text>
          </View>
        </ScrollView>
      </View>
    </>
  );
}
