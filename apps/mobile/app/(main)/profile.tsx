import * as React from "react";
import { ScrollView, TouchableOpacity, View, Alert, Image } from 'react-native';
import { router } from "expo-router";
import { BlurView } from 'expo-blur';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { Icon } from "@/components/ui/icon";
import {
  Settings,
  Star,
  Bell,
  Users,
  Calendar,
  Clock,
  ChevronRight,
  Heart,
  Gift,
  CreditCard,
  MapPin,
  Receipt,
  Award,
  Edit,
  HelpCircle,
  Menu,
  CheckCheck,
  Camera,
  Pen,
  Pencil,
} from 'lucide-react-native';
import { HeaderDrawer } from '@/components/layout/header';
import { useAuthContext } from "@/components/providers/auth";
import { useAuth } from "@/hooks/use-auth";

// ===================== Mock data =====================
const recentBookings = [
  { id: "1", restaurantName: "Nhà Hàng Hương Việt", date: "2024-03-20", time: "19:00", guests: 4, status: "completed", total: 850000, rating: 5 },
  { id: "2", restaurantName: "Sushi Tokyo",        date: "2024-03-18", time: "18:30", guests: 2, status: "completed", total: 650000, rating: 4 },
  { id: "3", restaurantName: "BBQ Garden",         date: "2024-03-15", time: "20:00", guests: 6, status: "cancelled",  total: 0,      rating: null },
];

const userStats = { totalBookings: 24, favoriteRestaurants: 8, totalSpent: 12500000, loyaltyPoints: 1250 };

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(amount);

// ===================== Reusables =====================
const SectionHeader = ({ title, subtitle, actionLabel, onAction }: {
  title: string; subtitle?: string; actionLabel?: string; onAction?: () => void;
}) => (
  <View className="px-1 mb-3 flex-row items-end justify-between">
    <View>
      <Text className="text-base font-semibold text-foreground">{title}</Text>
      {subtitle ? <Text className="text-xs text-muted-foreground mt-0.5">{subtitle}</Text> : null}
    </View>
    {actionLabel && onAction ? (
      <TouchableOpacity onPress={onAction} className="active:opacity-80">
        <Text className="text-primary text-xs font-medium">{actionLabel}</Text>
      </TouchableOpacity>
    ) : null}
  </View>
);

const StatCard = ({ value, label, className = "" }: { value: React.ReactNode; label: string; className?: string; }) => (
  <View className={`flex-1 items-center p-3 rounded-2xl bg-card ${className}`}>
    <Text className="text-lg font-bold">{value}</Text>
    <Text className="text-[11px] text-muted-foreground mt-0.5">{label}</Text>
  </View>
);

const ActionTile = ({ icon, label, onPress }: { icon: React.ReactNode; label: string; onPress?: () => void }) => (
  <TouchableOpacity onPress={onPress} className="w-[22%] aspect-square rounded-2xl items-center justify-center bg-card active:opacity-90">
    <View className="w-9 h-9 rounded-full bg-primary/10 items-center justify-center mb-1.5">
      {icon}
    </View>
    <Text className="text-[11px] text-center" numberOfLines={2}>{label}</Text>
  </TouchableOpacity>
);

const StatusBadge = ({ status }: { status: string }) => {
  const map: Record<string, { bg: string; fg: string; text: string }> = {
    completed: { bg: "bg-green-100", fg: "text-green-700", text: "Hoàn thành" },
    cancelled: { bg: "bg-red-100",   fg: "text-red-700",   text: "Đã hủy" },
    confirmed: { bg: "bg-blue-100",  fg: "text-blue-700",  text: "Đã xác nhận" },
    pending:   { bg: "bg-gray-100",  fg: "text-gray-700",  text: "Chờ xác nhận" },
  };
  const s = map[status] || map["pending"];
  return (
    <View className={`px-2 py-0.5 rounded-full ${s.bg}`}>
      <Text className={`text-[10px] ${s.fg}`}>{s.text}</Text>
    </View>
  );
};

const BookingItem = ({ item }: { item: typeof recentBookings[number] }) => (
  <TouchableOpacity className="flex-row gap-3 py-3 active:opacity-90">
    {/* Thumbnail giả lập (có thể thay bằng ảnh nhà hàng) */}
    <View className="w-12 h-12 rounded-xl bg-muted items-center justify-center">
      <Text className="text-base">🍽️</Text>
    </View>

    <View className="flex-1">
      <View className="flex-row items-center justify-between">
        <Text className="font-medium text-foreground flex-1 mr-2" numberOfLines={1}>{item.restaurantName}</Text>
        <StatusBadge status={item.status} />
      </View>

      <View className="flex-row items-center mt-1">
        <Icon as={Calendar} className="size-3.5 mr-1 text-muted-foreground" />
        <Text className="text-xs text-muted-foreground mr-3">{item.date}</Text>
        <Icon as={Clock} className="size-3.5 mr-1 text-muted-foreground" />
        <Text className="text-xs text-muted-foreground mr-3">{item.time}</Text>
        <Icon as={Users} className="size-3.5 mr-1 text-muted-foreground" />
        <Text className="text-xs text-muted-foreground">{item.guests} người</Text>
      </View>

      {item.status === "completed" && item.total > 0 ? (
        <View className="flex-row items-center justify-between mt-1.5">
          <Text className="text-sm font-semibold">{formatCurrency(item.total)}</Text>
          {item.rating ? (
            <View className="flex-row items-center">
              {Array.from({ length: item.rating }).map((_, i) => (
                <Star key={i} className="size-3.5 text-yellow-400" fill="currentColor" />
              ))}
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  </TouchableOpacity>
);

export default function ProfileScreen() {
  const { user, signOut, loading } = useAuthContext();
  console.log('ProfileScreen: Auth state:', { 
    hasUser: !!user, 
    userId: user?.id, 
    userEmail: user?.email,
    loading 
  });

  const handleSignOut = () => {
    Alert.alert(
      "Đăng xuất",
      "Bạn có chắc chắn muốn đăng xuất?",
      [
        { text: "Hủy", style: "cancel" },
        { text: "Đăng xuất", style: "destructive", onPress: () => signOut() }
      ]
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <View className="bg-green-100 px-2 py-1 rounded-full"><Text className="text-green-800 text-xs">Hoàn thành</Text></View>;
      case "cancelled":
        return <View className="bg-red-100 px-2 py-1 rounded-full"><Text className="text-red-800 text-xs">Đã hủy</Text></View>;
      case "confirmed":
        return <View className="bg-blue-100 px-2 py-1 rounded-full"><Text className="text-blue-800 text-xs">Đã xác nhận</Text></View>;
      default:
        return <View className="bg-gray-100 px-2 py-1 rounded-full"><Text className="text-gray-800 text-xs">Chờ xác nhận</Text></View>;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const MenuSection = ({ icon, title, subtitle, onPress, showChevron = true }: {
    icon: React.ReactNode;
    title: string;
    subtitle?: string;
    onPress: () => void;
    showChevron?: boolean;
  }) => (
    <TouchableOpacity onPress={onPress} className="flex-row items-center py-4 px-4">
      <View className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center mr-3">
        {icon}
      </View>
      <View className="flex-1">
        <Text className="font-medium">{title}</Text>
        {subtitle && <Text className="text-sm text-muted-foreground">{subtitle}</Text>}
      </View>
      {showChevron && <ChevronRight size={20} color="#666" />}
    </TouchableOpacity>
  );

  return (
    <>
      {/*<HeaderDrawer*/}
      {/*  title="Tài khoản"*/}
      {/*  position="right"*/}
      {/*  icon={Settings}*/}
      {/*  action={() => router.push("/(settings)/general-setting")}*/}
      {/*/>*/}

      <View className="absolute top-0 left-0 right-0 z-50 bg-transparent pt-16 pb-4 px-4 border-b border-transparent">
        <View className="flex-row items-center justify-between gap-3">
          <Button
            // onPress={toggleDrawer}
            size="icon"
            variant="ghost"
            className="bg-transparent rounded-full p-4"
          >
            <Icon
              as={Menu}
              size={24}
              // className="size-6"
            />
          </Button>
          <View className="flex-1 justify-center items-center">
            <Text className="text-xl font-semibold text-foreground">
              {/*{title}*/}
              X
            </Text>
          </View>
          <Button
            variant="outline"
            size="icon"
            onPress={() => router.push("/(settings)/general-setting")}
            className="w-10 h-10 rounded-full items-center justify-center"
          >
            <Icon as={Settings} className="size-6" />
          </Button>
        </View>
      </View>

      <View className="flex-1 bg-background">
        <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 24 }}>
          {/* ===== Hero (Shopee-like) ===== */}
          <View className="px-4 bg-muted-foreground">
            <View className="rounded-3xl overflow-hidden">
              <View className="flex justify-center items-start p-4 pl-0 pt-[136px]">
                <View className="">
                  <Avatar
                    alt="Ichibulup de Gortheia's Avatar"
                    className='w-24 h-24 border-2 border-background rounded-full'
                  >
                    <AvatarImage source={{ uri: "https://avatars.githubusercontent.com/u/95116413?v=4" }} />
                    <AvatarFallback>
                      <Text>RS</Text>
                    </AvatarFallback>
                  </Avatar>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => router.push("/(settings)/information-setting")}
                  >
                    <View className="flex justify-center items-center bg-muted-foreground aspect-square w-8 h-8 absolute bottom-0 right-0 border-4 border-background rounded-full">
                      <Icon as={Pencil} size={16} className="text-background" />
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
              {/*<View className="p-4 bg-gradient-to-br from-primary/90 via-primary to-primary/70">*/}
              {/*  <View className="flex-row items-center">*/}
              {/*    <Avatar alt="User Avatar" className="w-14 h-14 mr-3 border-2 border-white/50">*/}
              {/*      <AvatarImage source={{ uri: user.imageUrl }} />*/}
              {/*      <AvatarFallback>*/}
              {/*        <Text className="text-white font-bold">PJ</Text>*/}
              {/*      </AvatarFallback>*/}
              {/*    </Avatar>*/}
              {/*    <View className="flex-1">*/}
              {/*      <Text className="text-white text-base font-semibold">Xin chào, Pro J</Text>*/}
              {/*      <View className="mt-1 self-start rounded-full bg-white/15 px-2 py-0.5 flex-row items-center">*/}
              {/*        <Icon as={Award} className="size-3.5 mr-1 text-white" />*/}
              {/*        <Text className="text-[11px] text-white">VIP Member</Text>*/}
              {/*      </View>*/}
              {/*    </View>*/}
              {/*    <TouchableOpacity*/}
              {/*      className="bg-white/15 rounded-xl px-3 py-2 active:opacity-90"*/}
              {/*      onPress={() => router.push("/(settings)/profile" as any)}*/}
              {/*    >*/}
              {/*      <Text className="text-white text-xs font-medium">Cập nhật</Text>*/}
              {/*    </TouchableOpacity>*/}
              {/*  </View>*/}

              {/*  /!* Progress to next tier *!/*/}
              {/*  <View className="mt-3">*/}
              {/*    <View className="flex-row items-center justify-between mb-1">*/}
              {/*      <Text className="text-[11px] text-white/90">Còn {formatCurrency(500000)} để lên hạng</Text>*/}
              {/*      <Text className="text-[11px] text-white/90">{userStats.loyaltyPoints} điểm</Text>*/}
              {/*    </View>*/}
              {/*    <View className="h-2 rounded-full bg-white/20 overflow-hidden">*/}
              {/*      <View className="h-full w-2/3 bg-white/90" />*/}
              {/*    </View>*/}
              {/*  </View>*/}
              {/*</View>*/}

              {/* Quick wallet / voucher strip */}
              <View className="bg-card px-4 py-3 flex-row justify-between">
                <View className="items-center">
                  <Text className="text-sm font-semibold">{userStats.totalBookings}</Text>
                  <Text className="text-[11px] text-muted-foreground mt-0.5">Đặt bàn</Text>
                </View>
                <View className="items-center">
                  <Text className="text-sm font-semibold">{userStats.favoriteRestaurants}</Text>
                  <Text className="text-[11px] text-muted-foreground mt-0.5">Yêu thích</Text>
                </View>
                <View className="items-center">
                  <Text className="text-sm font-semibold">{userStats.loyaltyPoints}</Text>
                  <Text className="text-[11px] text-muted-foreground mt-0.5">Điểm</Text>
                </View>
                <View className="items-center">
                  <Text className="text-sm font-semibold">{formatCurrency(userStats.totalSpent)}</Text>
                  <Text className="text-[11px] text-muted-foreground mt-0.5">Đã chi</Text>
                </View>
              </View>
            </View>
          </View>

          {/* ===== Action Grid (mua sắm style) ===== */}
          <View className="px-4 mt-5">
            <SectionHeader title="Tiện ích nhanh" />
            <View className="flex-row flex-wrap justify-between gap-y-3">
              <ActionTile icon={<Icon as={Heart} className="size-6 text-primary" />} label="Yêu thích" onPress={() => {}} />
              <ActionTile icon={<Icon as={Gift} className="size-6 text-primary" />} label="Ưu đãi & Voucher" onPress={() => {}} />
              <ActionTile icon={<Icon as={CreditCard} className="size-6 text-primary" />} label="Thanh toán" onPress={() => {}} />
              <ActionTile icon={<Icon as={MapPin} className="size-6 text-primary" />} label="Địa chỉ" onPress={() => {}} />
              <ActionTile icon={<Icon as={Receipt} className="size-6 text-primary" />} label="Hóa đơn" onPress={() => {}} />
              <ActionTile icon={<Icon as={Bell} className="size-6 text-primary" />} label="Thông báo" onPress={() => {}} />
              <ActionTile icon={<Icon as={Calendar} className="size-6 text-primary" />} label="Đặt bàn của tôi" onPress={() => {}} />
              <ActionTile icon={<Icon as={Settings} className="size-6 text-primary" />} label="Cài đặt" onPress={() => router.push("/(settings)/general-setting")} />
            </View>
          </View>

          {/* ===== Voucher banner (promo) ===== */}
          <View className="px-4 mt-6">
            <View className="rounded-2xl overflow-hidden bg-primary/10 border border-primary/20">
              <View className="p-4 flex-row items-center justify-between">
                <View className="flex-1 pr-3">
                  <Text className="text-foreground font-semibold">Voucher độc quyền</Text>
                  <Text className="text-xs text-muted-foreground mt-0.5">Giảm tới 120K cho đặt bàn online</Text>
                </View>
                <TouchableOpacity className="bg-primary px-3 py-2 rounded-xl active:opacity-90">
                  <Text className="text-primary-foreground text-xs font-medium">Sưu tầm</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* ===== Recent bookings ===== */}
          <View className="px-4 mt-6">
            <SectionHeader title="Đặt bàn gần đây" subtitle="3 đặt bàn mới nhất" actionLabel="Xem tất cả" onAction={() => {}} />
            <Card className="border-0 shadow-sm bg-card/60">
              <CardContent className="p-3">
                {recentBookings.slice(0, 3).map((b, i) => (
                  <View key={b.id} className={`${i < 2 ? "border-b border-border/60" : ""}`}>
                    <BookingItem item={b} />
                  </View>
                ))}
              </CardContent>
            </Card>
          </View>

          {/* ===== Account & Help ===== */}
          <View className="px-4 mt-6">
            <SectionHeader title="Tài khoản & Hỗ trợ" />
            <Card className="border-0 bg-card/60">
              <CardContent className="p-0">
                {[
                  { icon: Settings, label: "Cài đặt tài khoản", sub: "Thông tin cá nhân, bảo mật", onPress: () => router.push("/(settings)/general-setting") },
                  { icon: Bell,         label: "Thông báo",          sub: "Quản lý cài đặt thông báo", onPress: () => {} },
                  { icon: Receipt,      label: "Lịch sử thanh toán", sub: "Xem chi tiết hóa đơn",      onPress: () => {} },
                ].map((row, idx) => (
                  <TouchableOpacity key={row.label} onPress={row.onPress} className={`flex-row items-center px-4 py-3 ${idx < 2 ? "border-b border-border/60" : ""}`}>
                    <View className="w-9 h-9 rounded-xl bg-primary/10 items-center justify-center mr-3">
                      <Icon as={row.icon} className="size-6 text-primary" />
                    </View>
                    <View className="flex-1">
                      <Text className="font-medium">{row.label}</Text>
                      <Text className="text-xs text-muted-foreground mt-0.5">{row.sub}</Text>
                    </View>
                    <ChevronRight size={18} color="#9CA3AF" />
                  </TouchableOpacity>
                ))}
              </CardContent>
            </Card>

            {/* Đăng xuất */}
            <TouchableOpacity onPress={handleSignOut} className="mt-4 active:opacity-90">
              <View className="w-full bg-destructive/10 border border-destructive/20 rounded-2xl items-center justify-center py-3">
                <Text className="text-destructive font-medium">Đăng xuất</Text>
              </View>
            </TouchableOpacity>

            {/* App info */}
            <View className="items-center mt-4 mb-2">
              <Text className="text-[11px] text-muted-foreground">Waddles Restaurant v1.0.0</Text>
              <Text className="text-[11px] text-muted-foreground mt-0.5">© 2024 Waddles. All rights reserved.</Text>
            </View>
          </View>
        </ScrollView>
      </View>

      <View className="flex-1 bg-background">
        <ScrollView className="flex-1 px-4">
          {/* Header Profile */}
          <Card className="mt-4 mb-4">
            <CardHeader>
              <View className="flex-row items-center justify-between">
                <CardTitle className="text-2xl font-bold">Hồ sơ của tôi</CardTitle>
                <TouchableOpacity
                  // onPress={() => router.push("/(settings)/profile")}
                  className="p-2 bg-muted rounded-lg"
                >
                  <Settings className="w-5 h-5 text-muted-foreground" />
                </TouchableOpacity>
              </View>
            </CardHeader>
            <CardContent>
              <View className="flex-row items-center">
                <Avatar alt="User Avatar" className="w-20 h-20 mr-4">
                  {/* <AvatarImage source={{ uri: user?.imageUrl }} /> */}
                  <AvatarFallback>
                    <Text className="text-lg font-bold">
                      {/*{user?.firstName?.charAt(0) || user?.emailAddresses[0]?.emailAddress.charAt(0)}*/}
                    </Text>
                  </AvatarFallback>
                </Avatar>
                <View className="flex-1">
                  <Text className="text-xl font-bold text-foreground mb-1">
                    {/*{user?.firstName ? `${user.firstName} ${user.lastName || ''}` : user?.emailAddresses[0]?.emailAddress}*/}
                  </Text>
                  <Text className="text-sm text-muted-foreground mb-2">Thành viên từ tháng 3/2024</Text>
                  <Badge variant="secondary" className="self-start">
                    <Star className="w-3 h-3 mr-1" />
                    <Text className="text-xs">VIP Member</Text>
                  </Badge>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* Stats Cards */}
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="text-lg">Thống kê của bạn</CardTitle>
            </CardHeader>
            <CardContent>
              <View className="flex-row justify-between">
                <View className="items-center flex-1">
                  <Text className="text-2xl font-bold text-primary mb-1">{userStats.totalBookings}</Text>
                  <Text className="text-xs text-muted-foreground">Đặt bàn</Text>
                </View>
                <View className="items-center flex-1">
                  <Text className="text-2xl font-bold text-green-600 mb-1">{userStats.favoriteRestaurants}</Text>
                  <Text className="text-xs text-muted-foreground">Yêu thích</Text>
                </View>
                <View className="items-center flex-1">
                  <Text className="text-2xl font-bold text-orange-600 mb-1">{formatCurrency(userStats.totalSpent)}</Text>
                  <Text className="text-xs text-muted-foreground">Đã chi tiêu</Text>
                </View>
                <View className="items-center flex-1">
                  <Text className="text-2xl font-bold text-purple-600 mb-1">{userStats.loyaltyPoints}</Text>
                  <Text className="text-xs text-muted-foreground">Điểm tích lũy</Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* Menu Options */}
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="text-lg">Tài khoản</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <TouchableOpacity
                // onPress={() => router.push("/(settings)/profile")}
                className="flex-row items-center p-4 border-b border-border"
              >
                <Edit className="w-5 h-5 text-gray-600 mr-3" />
                <View className="flex-1">
                  <Text className="font-medium">Chỉnh sửa hồ sơ</Text>
                  <Text className="text-sm text-muted-foreground">Cập nhật thông tin cá nhân</Text>
                </View>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </TouchableOpacity>

              <TouchableOpacity
                // onPress={() => router.push("/(settings)/notifications")}
                className="flex-row items-center p-4 border-b border-border"
              >
                <Bell className="w-5 h-5 text-gray-600 mr-3" />
                <View className="flex-1">
                  <Text className="font-medium">Thông báo</Text>
                  <Text className="text-sm text-muted-foreground">Quản lý cài đặt thông báo</Text>
                </View>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </TouchableOpacity>

              <TouchableOpacity
                // onPress={() => router.push("/(booking)/reservations")}
                className="flex-row items-center p-4"
              >
                <Calendar className="w-5 h-5 text-gray-600 mr-3" />
                <View className="flex-1">
                  <Text className="font-medium">Lịch sử đặt bàn</Text>
                  <Text className="text-sm text-muted-foreground">Xem các đặt bàn trước đây</Text>
                </View>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </TouchableOpacity>
            </CardContent>
          </Card>

          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="text-lg">Hỗ trợ</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <TouchableOpacity
                // onPress={() => router.push("/(settings)/about")}
                className="flex-row items-center p-4 border-b border-border"
              >
                <HelpCircle className="w-5 h-5 text-gray-600 mr-3" />
                <View className="flex-1">
                  <Text className="font-medium">Giới thiệu</Text>
                  <Text className="text-sm text-muted-foreground">FAQ & Hướng dẫn sử dụng</Text>
                </View>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </TouchableOpacity>

              <TouchableOpacity
                // onPress={() => router.push("/(tabs)/messages")}
                className="flex-row items-center p-4"
              >
                <Users className="w-5 h-5 text-gray-600 mr-3" />
                <View className="flex-1">
                  <Text className="font-medium">Liên hệ hỗ trợ</Text>
                  <Text className="text-sm text-muted-foreground">Chat trực tiếp với đội ngũ hỗ trợ</Text>
                </View>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </TouchableOpacity>
            </CardContent>
          </Card>

          {/* Recent Bookings */}
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="text-lg">Đặt bàn gần đây</CardTitle>
              <CardDescription>3 đặt bàn gần đây nhất</CardDescription>
            </CardHeader>
            <CardContent>
              {recentBookings.slice(0, 3).map((booking, index) => (
                <View key={booking.id} className={`${index !== 2 ? 'border-b border-border pb-3 mb-3' : ''}`}>
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="font-semibold text-foreground">{booking.restaurantName}</Text>
                    <Badge variant={booking.status === 'completed' ? 'default' : booking.status === 'cancelled' ? 'destructive' : 'secondary'}>
                      <Text className="text-xs">
                        {booking.status === 'completed' ? 'Hoàn thành' : booking.status === 'cancelled' ? 'Đã hủy' : 'Chờ xác nhận'}
                      </Text>
                    </Badge>
                  </View>
                  <View className="flex-row items-center text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4 mr-1" />
                    <Text className="text-sm text-muted-foreground mr-4">{booking.date}</Text>
                    <Clock className="w-4 h-4 mr-1" />
                    <Text className="text-sm text-muted-foreground mr-4">{booking.time}</Text>
                    <Users className="w-4 h-4 mr-1" />
                    <Text className="text-sm text-muted-foreground">{booking.guests} người</Text>
                  </View>
                  {booking.status === 'completed' && booking.total > 0 && (
                    <View className="flex-row items-center justify-between mt-2">
                      <Text className="text-sm font-medium">{formatCurrency(booking.total)}</Text>
                      {booking.rating && (
                        <View className="flex-row items-center">
                          {Array.from({ length: booking.rating }).map((_, i) => (
                            <Star key={i} className="w-4 h-4 text-yellow-400" fill="currentColor" />
                          ))}
                        </View>
                      )}
                    </View>
                  )}
                </View>
              ))}
            </CardContent>
          </Card>
        </ScrollView>
      </View>
    </>
  );
}


  //                   <Text className="text-xs text-muted-foreground text-center">Lượt đặt bàn</Text>
  //                 </CardContent>
  //               </Card>
  //               <Card className="flex-1 border-0 shadow-sm bg-card/50 backdrop-blur-sm">
  //                 <CardContent className="p-4 items-center">
  //                   <Text className="text-2xl font-bold text-blue-500 mb-1">{userStats.favoriteRestaurants}</Text>
  //                   <Text className="text-xs text-muted-foreground text-center">Yêu thích</Text>
  //                 </CardContent>
  //               </Card>
  //               <Card className="flex-1 border-0 shadow-sm bg-card/50 backdrop-blur-sm">
  //                 <CardContent className="p-4 items-center">
  //                   <Text className="text-lg font-bold text-amber-500 mb-1">{userStats.loyaltyPoints}</Text>
  //                   <Text className="text-xs text-muted-foreground text-center">Điểm tích lũy</Text>
  //                 </CardContent>
  //               </Card>
  //             </View>
  //           </View>

  //           {/* Recent Bookings với thiết kế iOS 18 */}
  //           <View className="px-4 mb-8">
  //             <View className="flex-row items-center justify-between mb-3">
  //               <Text className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-1">
  //                 📅 Lịch sử gần đây
  //               </Text>
  //               <TouchableOpacity onPress={() => console.log('Navigate to history')}>
  //                 <Text className="text-primary text-sm font-medium">Xem tất cả</Text>
  //               </TouchableOpacity>
  //             </View>

  //             <Card className="border-0 shadow-sm bg-card/50 backdrop-blur-sm">
  //               <CardContent className="p-0">
  //                 {recentBookings.slice(0, 3).map((booking, index) => (
  //                   <View key={booking.id}>
  //                     <View className="p-5">
  //                       <View className="flex-row items-start justify-between mb-3">
  //                         <View className="flex-1">
  //                           <Text className="text-base font-semibold text-foreground mb-1">{booking.restaurantName}</Text>
  //                           <View className="flex-row items-center mb-1">
  //                             <Text className="text-lg mr-2">📅</Text>
  //                             <Text className="text-sm text-muted-foreground">
  //                               {booking.date} • {booking.time}
  //                             </Text>
  //                           </View>
  //                           <View className="flex-row items-center">
  //                             <Text className="text-lg mr-2">👥</Text>
  //                             <Text className="text-sm text-muted-foreground">
  //                               {booking.guests} người
  //                             </Text>
  //                           </View>
  //                         </View>
  //                         <View className="items-end">
  //                           {getStatusBadge(booking.status)}
  //                           {booking.total > 0 && (
  //                             <Text className="text-sm font-medium mt-1 text-foreground">
  //                               {formatCurrency(booking.total)}
  //                             </Text>
  //                           )}
  //                         </View>
  //                       </View>
  //                       {booking.rating && (
  //                         <View className="flex-row items-center">
  //                           <Text className="text-sm text-muted-foreground mr-2">Đánh giá:</Text>
  //                           {[...Array(5)].map((_, i) => (
  //                             <Star
  //                               key={i}
  //                               size={14}
  //                               fill={i < booking.rating! ? "#F59E0B" : "transparent"}
  //                               color="#F59E0B"
  //                             />
  //                           ))}
  //                         </View>
  //                       )}
  //                     </View>
  //                     {index < 2 && <View className="border-b border-border/50 ml-5" />}
  //                   </View>
  //                 ))}
  //               </CardContent>
  //             </Card>
  //           </View>

  //           {/* Menu Options với thiết kế iOS 18 */}
  //           <View className="px-4 mb-8">
  //             <Text className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 px-1">
  //               🎯 Hoạt động
  //             </Text>
  //             <Card className="border-0 shadow-sm bg-card/50 backdrop-blur-sm">
  //               <CardContent className="p-0">
  //                 <MenuSection
  //                   icon="📅"
  //                   title="Đặt bàn của tôi"
  //                   subtitle="Xem và quản lý đặt bàn"
  //                   onPress={() => console.log('Navigate to reservations')}
  //                 />
  //                 <View className="border-b border-border/50 ml-14" />
  //                 <MenuSection
  //                   icon="❤️"
  //                   title="Yêu thích"
  //                   subtitle="Nhà hàng và món ăn yêu thích"
  //                   onPress={() => console.log('Navigate to promotions')}
  //                 />
  //                 <View className="border-b border-border/50 ml-14" />
  //                 <MenuSection
  //                   icon="🏆"
  //                   title="Điểm thưởng"
  //                   subtitle={`${userStats.loyaltyPoints} điểm có thể sử dụng`}
  //                   onPress={() => console.log('Navigate to promotions')}
  //                 />
  //                 <View className="border-b border-border/50 ml-14" />
  //                 <MenuSection
  //                   icon="🧾"
  //                   title="Lịch sử thanh toán"
  //                   subtitle="Xem chi tiết hóa đơn"
  //                   onPress={() => console.log('Navigate to history')}
  //                 />
  //               </CardContent>
  //             </Card>
  //           </View>

  //           {/* Settings với thiết kế iOS 18 */}
  //           <View className="px-4 mb-8">
  //             <Text className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 px-1">
  //               ⚙️ Cài đặt
  //             </Text>
  //             <Card className="border-0 shadow-sm bg-card/50 backdrop-blur-sm">
  //               <CardContent className="p-0">
  //                 <MenuSection
  //                   icon="⚙️"
  //                   title="Cài đặt tài khoản"
  //                   subtitle="Thông tin cá nhân, bảo mật"
  //                   onPress={() => router.push("/(settings)" as any)}
  //                 />
  //                 <View className="border-b border-border/50 ml-14" />
  //                 <MenuSection
  //                   icon="🔔"
  //                   title="Thông báo"
  //                   subtitle="Cài đặt thông báo"
  //                   onPress={() => router.push("/(settings)/notifications")}
  //                 />
  //                 <View className="border-b border-border/50 ml-14" />
  //                 <MenuSection
  //                   icon="💳"
  //                   title="Phương thức thanh toán"
  //                   subtitle="Quản lý thẻ và ví điện tử"
  //                   onPress={() => { }}
  //                 />
  //                 <View className="border-b border-border/50 ml-14" />
  //                 <MenuSection
  //                   icon="📍"
  //                   title="Địa chỉ"
  //                   subtitle="Quản lý địa chỉ giao hàng"
  //                   onPress={() => { }}
  //                 />
  //                 <View className="border-b border-border/50 ml-14" />
  //                 <MenuSection
  //                   icon="❓"
  //                   title="Trợ giúp & Hỗ trợ"
  //                   subtitle="FAQ, liên hệ hỗ trợ"
  //                   onPress={() => router.push("/(settings)/about")}
  //                 />
  //               </CardContent>
  //             </Card>
  //           </View>

  //           {/* Sign Out với thiết kế iOS 18 */}
  //           <View className="px-4 mb-8">
  //             <Text className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 px-1">
  //               ⚠️ Tài khoản
  //             </Text>
  //             <Card className="border-0 shadow-sm bg-card/50 backdrop-blur-sm">
  //               <CardContent className="p-0">
  //                 <TouchableOpacity
  //                   onPress={handleSignOut}
  //                   className="flex-row items-center py-4 px-5 active:bg-red-50"
  //                 >
  //                   <View className="w-10 h-10 bg-red-100 rounded-xl items-center justify-center mr-4">
  //                     <Text className="text-lg">🚪</Text>
  //                   </View>
  //                   <View className="flex-1">
  //                     <Text className="text-base font-medium text-red-600">Đăng xuất</Text>
  //                   </View>
  //                 </TouchableOpacity>
  //               </CardContent>
  //             </Card>
  //           </View>

  //           {/* App Info */}
  //           <View className="px-4 pb-8">
  //             <Text className="text-center text-xs text-muted-foreground">
  //               Waddles Restaurant v1.0.0
  //             </Text>
  //             <Text className="text-center text-xs text-muted-foreground mt-1">
  //               © 2024 Waddles. All rights reserved.
  //             </Text>
  //           </View>
  //         </ScrollView>
  //       </>
  //     ) : (
  //       <>
  //         <TouchableOpacity
  //           className="m-4 bg-primary py-3 px-6 rounded-lg"
  //           onPress={() => router.push('/sign-in')}
  //         >
  //           <Text className="text-white text-center font-medium">Đăng nhập</Text>
  //         </TouchableOpacity>
  //         <TouchableOpacity
  //           className="m-4 border border-border py-3 px-6 rounded-lg"
  //           onPress={() => router.push('/sign-up')}
  //         >
  //           <Text className="text-foreground text-center font-medium">Đăng ký</Text>
  //         </TouchableOpacity>
  //       </>
  //     )}
  //   </>
  // );
