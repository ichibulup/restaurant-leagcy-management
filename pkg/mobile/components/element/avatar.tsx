import * as React from 'react';
import { ScrollView, TouchableOpacity, View, Image, ImageBackground } from 'react-native';
import { useRouter } from "expo-router";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Text } from "@/components/ui/text";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import { Pencil, Camera, LucideIcon, Star } from 'lucide-react-native';
import { formatCurrency, getUserName } from '@/lib/utils/formatters';
import { cn } from '@/lib/utils';
import { User } from '@/lib/interfaces';
import { useAuth } from '@/hooks/use-auth';
import { useUser } from '@/hooks/use-user';

export function AvatarEdit({
  outline,
  type,
  badge,
  className
}: {
  outline?: "border-muted-foreground" | "border-background";
  type?: "edit" | "upload";
  badge?: {
    color?: string;
    text: string;
    icon?: LucideIcon;
  };
  className?: string;
}) {
  const router = useRouter();
  const { user } = useUser();
  const alertDialog = useAlertDialog();

  return (
    <>
      <View
        className={cn(
          'p-4 px-0',
          className,
          badge ? 'flex-row items-end justify-between' : 'flex items-center justify-center'
        )}>
        <View className="">
          <Avatar alt="Avatar" className={cn('h-24 w-24 rounded-full border-2', outline)}>
            {/*<AvatarImage source={{ uri: 'https://avatars.githubusercontent.com/u/95116413?v=4' }} />*/}
            <AvatarImage source={{ uri: user?.avatarUrl! ?? user?.imageUrl! }} />
            <AvatarFallback className="bg-professional-sub">
              <Text className="text-background text-3xl">
                {(user?.firstName?.charAt(0) ?? 'U').toUpperCase()}
                {(user?.lastName?.charAt(0) ?? 'A').toUpperCase()}
              </Text>
            </AvatarFallback>
          </Avatar>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => {
              if (type === 'edit') {
                router.push('/(settings)/information-setting');
              } else if (type === 'upload') {
                alertDialog.showAlert({
                  title: 'Upload Avatar',
                  description: 'Chức năng tải lên avatar chưa được triển khai.',
                });
              } else {
                // Do nothing
              }
            }}>
            <View
              className={cn(
                'absolute bottom-0 right-0 flex aspect-square h-8 w-8 items-center justify-center rounded-full border-4',
                outline,
                outline === 'border-muted-foreground' ? 'bg-muted' : 'bg-muted-foreground'
              )}>
              {type === 'edit' ? (
                <Icon as={Pencil} size={16} className="text-background" />
              ) : type === 'upload' ? (
                <Icon as={Camera} size={16} className="text-background" />
              ) : null}
            </View>
          </TouchableOpacity>
        </View>
        {badge && (
          <View className="">
            {/*<Text className="text-xl font-bold text-foreground">*/}
            {/*  /!*{user?.firstName ? `${user.firstName} ${user.lastName || ''}` : user?.emailAddresses[0]?.emailAddress}*!/*/}
            {/*</Text>*/}
            <Badge variant="secondary" className="h-9 self-end rounded-md">
              <Icon as={badge?.icon || Pencil} className="h-4 w-4" />
              <Text className="text-xs">{badge?.text}</Text>
            </Badge>
            {/* <Text className="text-sm text-muted self-end">Thành viên từ tháng 3/2024</Text> */}
          </View>
        )}
      </View>
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
    </>
  );
}

export function AvatarProfile({
  text,
  icon
}: {
  text: string;
  icon?: LucideIcon;
}) {
  return (
    <>
      <ImageBackground
        source={require('@/public/background/profile-banner.png')}
        className="p-4"
        resizeMode="cover">
        {/* Lớp Overlay mờ (tùy chọn) để text dễ đọc hơn nếu ảnh quá sáng */}
        <View className="">
          <AvatarEdit
            type="edit"
            className="p-0"
            outline="border-background"
            badge={{
              text,
              icon,
              // color: 'text-yellow-400',
            }}
          />
        </View>
      </ImageBackground>
      {/*<View className="bg-muted-foreground px-4">*/}
      {/*  <View className="overflow-hidden rounded-3xl">*/}
      {/*    <AvatarEdit*/}
      {/*      type="edit"*/}
      {/*      outline="border-muted-foreground"*/}
      {/*      badge={{*/}
      {/*        text: 'VIP Member',*/}
      {/*        icon: Star,*/}
      {/*        // color: 'text-yellow-400',*/}
      {/*      }}*/}
      {/*    />*/}
      {/*    <View className="flex-row justify-between bg-card px-4 py-3">*/}
      {/*      <View className="items-center">*/}
      {/*        <Text className="text-sm font-semibold">X</Text>*/}
      {/*        <Text className="mt-0.5 text-xs text-muted-foreground">Đặt bàn</Text>*/}
      {/*      </View>*/}
      {/*      <View className="items-center">*/}
      {/*        <Text className="text-sm font-semibold">X</Text>*/}
      {/*        <Text className="mt-0.5 text-xs text-muted-foreground">Yêu thích</Text>*/}
      {/*      </View>*/}
      {/*      <View className="items-center">*/}
      {/*        <Text className="text-sm font-semibold">X</Text>*/}
      {/*        <Text className="mt-0.5 text-xs text-muted-foreground">Điểm</Text>*/}
      {/*      </View>*/}
      {/*      <View className="items-center">*/}
      {/*        <Text className="text-sm font-semibold">X</Text>*/}
      {/*        <Text className="mt-0.5 text-xs text-muted-foreground">Đã chi</Text>*/}
      {/*      </View>*/}
      {/*    </View>*/}
      {/*  </View>*/}
      {/*</View>*/}
    </>
  );
}

export function AvatarUser({
  user,
  outline,
  className,
}: {
  user?: User | null;
  outline?: 'border-muted' | 'border-background';
  className?: string;
}) {
  return (
    <View className={cn('flex-row items-center justify-start gap-2 p-2', className)}>
      <Avatar alt="Avatar" className={cn('h-12 w-12 rounded-full border-2', outline)}>
        {user ? (
          <>
            <AvatarImage
              source={{ uri: user?.imageUrl! }}
            />
            <AvatarFallback className="bg-professional-sub">
              <Text className="text-background">
                {(user?.firstName?.charAt(0) ?? 'U').toUpperCase()}
                {(user?.lastName?.charAt(0) ?? 'A').toUpperCase()}
              </Text>
            </AvatarFallback>
          </>
        ) : (
          <>
            <AvatarFallback className="bg-professional-sub">
              <Text className="text-background">VA</Text>
            </AvatarFallback>
          </>
        )}
      </Avatar>
      <View>
        <Text className="" numberOfLines={1}>
          {getUserName(user)}
        </Text>
        <Text className="text-xs text-muted-foreground" numberOfLines={1}>
          {user ? user.email : 'user@gorth.org'}
        </Text>
      </View>
    </View>
  );
}

export function AvatarOrder({
  user,
  outline,
  className,
}: {
  user?: User | null,
  outline?: 'border-muted' | 'border-background';
  className?: string;
}) {
  return (
    <View className={cn('flex-row items-center justify-start gap-2 p-4', className)}>
      <Avatar alt="Avatar" className={cn('h-12 w-12 rounded-full border-2', outline)}>
        {user ? (
          <>
            <AvatarImage source={{ uri: user?.imageUrl! }} />
            <AvatarFallback className="bg-professional-sub">
              <Text className="text-background">
                {(user?.firstName?.charAt(0) ?? 'U').toUpperCase()}
                {(user?.lastName?.charAt(0) ?? 'A').toUpperCase()}
              </Text>
            </AvatarFallback>
          </>
        ) : (
          <>
            <AvatarFallback className="bg-professional-sub">
              <Text className="text-background">VA</Text>
            </AvatarFallback>
          </>
        )}
      </Avatar>
      <View>
        <Text className="text-xs text-muted-foreground" numberOfLines={1}>
          {user?.role === "customer" ? "Khách hàng" : "Giao hàng"}
        </Text>
        <Text className="" numberOfLines={1}>
          {getUserName(user)}
        </Text>
      </View>
    </View>
  );
}

export function AvatarChat({
  user,
  displayName,
  avatarUrl,
  roleLabel,
  outline,
  showInfo = false,
}: {
  user?: User | null;
  displayName?: string;
  avatarUrl?: string;
  roleLabel?: string;
  outline?: 'border-muted' | 'border-background';
  showInfo?: boolean;
}) {
  const resolvedName = displayName ?? getUserName(user);
  const resolvedAvatar = avatarUrl || user?.avatarUrl || user?.imageUrl || '';
  const initials = resolvedName
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'VA';
  const resolvedRole =
    roleLabel ??
    (user?.role === 'customer'
      ? 'Khách hàng'
      : user?.role === 'delivery'
        ? 'Giao hàng'
        : user?.role
          ? 'Nhân viên'
          : undefined);
  const containerClassName = showInfo
    ? 'flex-row items-center justify-start gap-2 p-4'
    : 'flex-row items-start justify-start';

  return (
    <View className={cn(containerClassName)}>
      <Avatar
        alt="Avatar"
        className={cn('h-10 w-10 rounded-full', outline)}
      >
        {resolvedAvatar ? <AvatarImage source={{ uri: resolvedAvatar }} /> : null}
        <AvatarFallback className="bg-professional-sub">
          <Text className="text-background">{initials}</Text>
        </AvatarFallback>
      </Avatar>
      {showInfo ? (
        <View>
          {resolvedRole ? (
            <Text className="text-xs text-muted-foreground" numberOfLines={1}>
              {resolvedRole}
            </Text>
          ) : null}
          <Text className="" numberOfLines={1}>
            {resolvedName}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
