import React from 'react';
import { Image, TouchableOpacity, View } from 'react-native';
import { Calendar, ChevronRight, Clock, LucideIcon, MapPin, Star, Users } from 'lucide-react-native';

import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/utils';
import type { ProfileBooking } from '@/lib/utils/formatters';

export type SectionHeaderProps = {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: LucideIcon;
  variant?: 'muted' | 'base';
  className?: string;
};

export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
  icon,
  variant = 'muted',
  className,
}: SectionHeaderProps) {
  const titleClassName =
    variant === 'muted'
      ? 'text-xs font-medium text-muted-foreground uppercase tracking-wider'
      : 'text-base font-semibold text-foreground';
  const subtitleClassName =
    variant === 'muted' ? 'text-xs text-muted-foreground' : 'text-xs text-muted-foreground';

  return (
    <View className={cn('flex-row items-center justify-between', className)}>
      <View className="flex-row items-center gap-2">
        {icon ? <Icon as={icon} size={16} className="text-muted-foreground" /> : null}
        <View>
          <Text className={titleClassName}>{title}</Text>
          {subtitle ? <Text className={subtitleClassName}>{subtitle}</Text> : null}
        </View>
      </View>
      {actionLabel && onAction ? (
        <TouchableOpacity onPress={onAction} className="active:opacity-80">
          <Text className="text-primary text-xs font-medium">{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function QuickActionTile({
  icon,
  label,
  onPress,
  colorClassName,
  className,
}: {
  icon: LucideIcon;
  label: string;
  onPress?: () => void;
  colorClassName?: string;
  className?: string;
}) {
  return (
    <TouchableOpacity className={cn('items-center', className ?? 'flex-1')} onPress={onPress}>
      <View
        className={cn(
          'w-16 h-16 rounded-2xl items-center justify-center mb-3 shadow-sm',
          colorClassName ?? 'bg-muted'
        )}
      >
        <Icon as={icon} size={22} className="text-foreground" />
      </View>
      <Text className="text-sm font-medium text-center text-foreground">{label}</Text>
    </TouchableOpacity>
  );
}

export function PromotionCard({
  title,
  subtitle,
  colorClassName,
}: {
  title: string;
  subtitle: string;
  colorClassName: string;
}) {
  return (
    <View className={cn('rounded-2xl p-6 w-72', colorClassName)}>
      <Text className="text-white font-bold text-xl mb-2">{title}</Text>
      <Text className="text-white/90 text-sm leading-5">{subtitle}</Text>
    </View>
  );
}

export function CategoryTile({
  title,
  imageUrl,
  icon,
  onPress,
}: {
  title: string;
  imageUrl?: string | null;
  icon: LucideIcon;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity className="items-center mr-4" onPress={onPress}>
      <View className="w-16 h-16 rounded-full bg-muted items-center justify-center mb-2 overflow-hidden">
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} className="h-full w-full" />
        ) : (
          <Icon as={icon} size={22} className="text-muted-foreground" />
        )}
      </View>
      <Text className="text-xs text-center font-medium" numberOfLines={1}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

export function RestaurantCard({
  name,
  address,
  description,
  imageUrl,
  statusLabel,
  statusVariant,
  onPress,
}: {
  name: string;
  address?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  statusLabel?: string;
  statusVariant?: BadgeProps['variant'];
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity className="mr-4" onPress={onPress}>
      <Card className="w-72 overflow-hidden">
        <View className="relative">
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} className="h-32 w-full" resizeMode="cover" />
          ) : (
            <View className="h-32 w-full items-center justify-center bg-muted">
              <Icon as={MapPin} size={28} className="text-muted-foreground" />
            </View>
          )}
          {statusLabel && statusVariant ? (
            <View className="absolute top-2 left-2">
              <Badge variant={statusVariant}>
                <Text className="text-xs">{statusLabel}</Text>
              </Badge>
            </View>
          ) : null}
        </View>
        <CardContent className="p-3 gap-2">
          <Text className="font-semibold text-base" numberOfLines={1}>
            {name}
          </Text>
          <View className="flex-row items-center">
            <Icon as={MapPin} size={12} className="text-muted-foreground" />
            <Text className="text-xs text-muted-foreground ml-1" numberOfLines={1}>
              {address || 'Chưa cập nhật địa chỉ'}
            </Text>
          </View>
          {description ? (
            <Text className="text-xs text-muted-foreground" numberOfLines={2}>
              {description}
            </Text>
          ) : null}
        </CardContent>
      </Card>
    </TouchableOpacity>
  );
}

export function ReservationSummaryCard({
  restaurantName,
  statusLabel,
  statusVariant,
  dateLabel,
  timeLabel,
  partySize,
  tableNumber,
  onDetail,
  onOrder,
}: {
  restaurantName: string;
  statusLabel?: string;
  statusVariant?: BadgeProps['variant'];
  dateLabel?: string | null;
  timeLabel?: string | null;
  partySize?: number | null;
  tableNumber?: string | number | null;
  onDetail?: () => void;
  onOrder?: () => void;
}) {
  return (
    <Card className="border-0 shadow-sm bg-card/50">
      <CardContent className="p-5 gap-4">
        <View className="flex-row items-start justify-between">
          <View className="flex-1">
            <Text className="text-base font-semibold" numberOfLines={1}>
              {restaurantName}
            </Text>
            <Text className="text-xs text-muted-foreground">Lịch đặt gần nhất</Text>
          </View>
          {statusLabel && statusVariant ? (
            <Badge variant={statusVariant}>
              <Text className="text-xs">{statusLabel}</Text>
            </Badge>
          ) : null}
        </View>
        <View className="gap-2">
          {dateLabel || timeLabel ? (
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Icon as={Calendar} size={14} className="text-muted-foreground" />
                <Text className="text-sm text-muted-foreground ml-2">
                  {dateLabel || 'Chưa xác định'}
                </Text>
              </View>
              <Text className="text-sm text-muted-foreground">{timeLabel || '--:--'}</Text>
            </View>
          ) : null}
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <Icon as={Users} size={14} className="text-muted-foreground" />
              <Text className="text-sm text-muted-foreground ml-2">
                {partySize ?? 0} người
              </Text>
            </View>
            {tableNumber ? (
              <Text className="text-sm font-medium">Bàn {tableNumber}</Text>
            ) : null}
          </View>
        </View>
        <View className="flex-row gap-3">
          {onDetail ? (
            <Button className="flex-1" variant="outline" onPress={onDetail}>
              <Text>Chi tiết</Text>
            </Button>
          ) : null}
          {onOrder ? (
            <Button className="flex-1" onPress={onOrder}>
              <Text>Gọi món</Text>
            </Button>
          ) : null}
        </View>
      </CardContent>
    </Card>
  );
}

export function ProfileStatCard({
  value,
  label,
  className,
}: {
  value: React.ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <View className={cn('flex-1 items-center p-3 rounded-2xl bg-card', className)}>
      <Text className="text-lg font-bold">{value}</Text>
      <Text className="text-[11px] text-muted-foreground mt-0.5">{label}</Text>
    </View>
  );
}

export function ProfileBookingItem({
  booking,
  statusLabel,
  statusVariant,
  showDivider = false,
}: {
  booking: ProfileBooking;
  statusLabel: string;
  statusVariant: BadgeProps['variant'];
  showDivider?: boolean;
}) {
  return (
    <View className={cn('py-3', showDivider && 'border-b border-border/60')}>
      <View className="flex-row items-center justify-between">
        <Text className="mr-2 flex-1 font-medium text-foreground" numberOfLines={1}>
          {booking.restaurantName}
        </Text>
        <Badge variant={statusVariant}>
          <Text className="text-xs">{statusLabel}</Text>
        </Badge>
      </View>
      <View className="mt-1 flex-row items-center">
        <Icon as={Calendar} className="mr-1 size-3.5 text-muted-foreground" />
        <Text className="mr-3 text-xs text-muted-foreground">{booking.date}</Text>
        <Icon as={Clock} className="mr-1 size-3.5 text-muted-foreground" />
        <Text className="mr-3 text-xs text-muted-foreground">{booking.time}</Text>
        <Icon as={Users} className="mr-1 size-3.5 text-muted-foreground" />
        <Text className="text-xs text-muted-foreground">{booking.guests} người</Text>
      </View>
      {booking.total > 0 ? (
        <View className="mt-1.5 flex-row items-center justify-between">
          <Text className="text-sm font-semibold">{booking.totalLabel}</Text>
          {booking.rating ? (
            <View className="flex-row items-center">
              {Array.from({ length: booking.rating }).map((_, i) => (
                <Star key={i} className="size-3.5 text-yellow-400" fill="currentColor" />
              ))}
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export function ProfileMenuRow({
  icon,
  title,
  subtitle,
  onPress,
  showDivider = false,
}: {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  showDivider?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className={cn('flex-row items-center px-4 py-3', showDivider && 'border-b border-border/60')}
    >
      <View className="w-9 h-9 rounded-xl bg-primary/10 items-center justify-center mr-3">
        <Icon as={icon} className="size-5 text-primary" />
      </View>
      <View className="flex-1">
        <Text className="font-medium">{title}</Text>
        {subtitle ? <Text className="text-xs text-muted-foreground mt-0.5">{subtitle}</Text> : null}
      </View>
      <Icon as={ChevronRight} size={18} className="text-muted-foreground" />
    </TouchableOpacity>
  );
}
