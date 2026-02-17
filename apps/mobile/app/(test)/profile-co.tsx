import React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin,
  ShoppingBag,
  Calendar,
  Award,
  Star,
  ArrowRight,
  Settings,
  LogOut,
  Edit,
  RefreshCcw,
  AlertCircle,
  TrendingUp
} from 'lucide-react-native';
import { useGetMeQuery, useGetMyOrderQuery } from '@/state/api';
import * as SecureStore from 'expo-secure-store';
import { Indicator } from '@/components/layout/indicator';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import { formatDateByLocale, formatVndCurrency } from '@/lib/utils/formatters';

export default function ProfileScreen() {
  const router = useRouter();
  const { data: user, isLoading, error, refetch } = useGetMeQuery();
  const { data: orders = [] } = useGetMyOrderQuery(
    user?.id ? { customerId: user.id } : undefined,
    { skip: !user?.id }
  );
  const alertDialog = useAlertDialog();

  const handleLogout = () => {
    alertDialog.showAlert({
      title: 'Đăng xuất',
      description: 'Bạn có chắc chắn muốn đăng xuất?',
      actions: [
        { label: 'Hủy', isCancel: true },
        {
          label: 'Đăng xuất',
          variant: 'destructive',
          onPress: async () => {
            await SecureStore.deleteItemAsync('accessToken');
            router.replace('/login' as any);
          },
        },
      ],
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <Indicator text="Đang tải thông tin..." />
      </SafeAreaView>
    );
  }

  if (error || !user) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center p-6">
          <AlertCircle size={48} className="text-destructive mb-4" />
          <Text className="text-lg font-semibold text-center mb-2">
            Không thể tải thông tin
          </Text>
          <Text className="text-muted-foreground text-center mb-4">
            Vui lòng thử lại sau
          </Text>
          <Button onPress={() => refetch()}>
            <RefreshCcw size={16} className="mr-2" />
            <Text>Thử lại</Text>
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  // Calculate statistics
  const totalOrders = orders.length;
  const completedOrders = orders.filter((o: any) => o.status === 'COMPLETED').length;
  const totalSpent = orders
    .filter((o: any) => o.status === 'COMPLETED')
    .reduce((sum: number, o: any) => sum + (o.totalAmount || 0), 0);

  // Mock loyalty data (replace with real data from API)
  const loyaltyPoints = user.loyaltyPoints || 0;
  const loyaltyTier = user.loyaltyTier || 'Bronze';
  const nextTierPoints = 1000; // Points needed for next tier

  const tierColors: Record<string, string> = {
    Bronze: 'bg-amber-700',
    Silver: 'bg-gray-400',
    Gold: 'bg-yellow-500',
    Platinum: 'bg-purple-500',
  };

  const tierProgress = (loyaltyPoints / nextTierPoints) * 100;

  // Get initials for avatar
  const getInitials = () => {
    const names = user.fullName?.split(' ') || ['User'];
    return names.map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  // Recent orders (last 5)
  const recentOrders = orders
    .sort((a: any, b: any) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime())
    .slice(0, 5);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
      <ScrollView className="flex-1">
        {/* Header with Avatar */}
        <View className="bg-primary p-6 pb-20">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-2xl font-bold text-primary-foreground">Tài khoản</Text>
            <Pressable onPress={() => router.push('/(protected)/setting' as any)}>
              <Settings size={24} className="text-primary-foreground" />
            </Pressable>
          </View>

          <View className="flex-row items-center">
            <Avatar alt={user.fullName || 'User'} className="h-20 w-20">
              {user.profileImage && <AvatarImage source={{ uri: user.profileImage }} />}
              <AvatarFallback>
                <Text className="text-2xl">{getInitials()}</Text>
              </AvatarFallback>
            </Avatar>

            <View className="flex-1 ml-4">
              <Text className="text-xl font-bold text-primary-foreground">
                {user.fullName || 'Người dùng'}
              </Text>
              <Text className="text-sm text-primary-foreground/80 mt-1">
                {user.email}
              </Text>
              <View className="flex-row items-center mt-2">
                <Badge className={tierColors[loyaltyTier]}>
                  <Star size={12} className="mr-1" />
                  <Text className="text-white">{loyaltyTier}</Text>
                </Badge>
              </View>
            </View>

            <Pressable
              onPress={() =>
                alertDialog.showAlert({
                  title: 'Chỉnh sửa',
                  description: 'Chức năng đang phát triển',
                })
              }
            >
              <Edit size={20} className="text-primary-foreground" />
            </Pressable>
          </View>
        </View>

        <View className="px-6 -mt-16">
          {/* Loyalty Card */}
          <Card className="mb-4 shadow-lg">
            <CardHeader>
              <CardTitle className="flex-row items-center">
                <Award size={20} className="mr-2 text-primary" />
                Điểm thưởng
              </CardTitle>
              <CardDescription>Tích lũy điểm để lên hạng cao hơn</CardDescription>
            </CardHeader>
            <CardContent>
              <View className="flex-row items-end justify-between mb-3">
                <View>
                  <Text className="text-3xl font-bold text-primary">{loyaltyPoints}</Text>
                  <Text className="text-sm text-muted-foreground">điểm hiện tại</Text>
                </View>
                <View className="items-end">
                  <Text className="text-sm text-muted-foreground">Cần thêm</Text>
                  <Text className="text-lg font-semibold">{nextTierPoints - loyaltyPoints}</Text>
                  <Text className="text-xs text-muted-foreground">để lên hạng</Text>
                </View>
              </View>

              {/* Progress Bar */}
              <View className="h-2 bg-muted rounded-full overflow-hidden">
                <View 
                  className="h-full bg-primary"
                  style={{ width: `${Math.min(tierProgress, 100)}%` }}
                />
              </View>

              <View className="flex-row items-center justify-between mt-2">
                <Text className="text-xs text-muted-foreground">{loyaltyTier}</Text>
                <Text className="text-xs text-muted-foreground">Next Tier</Text>
              </View>
            </CardContent>
          </Card>

          {/* Statistics */}
          <View className="flex-row mb-4 gap-2">
            <Card className="flex-1">
              <CardContent className="pt-4 items-center">
                <ShoppingBag size={24} className="text-primary mb-2" />
                <Text className="text-2xl font-bold">{totalOrders}</Text>
                <Text className="text-xs text-muted-foreground text-center">Tổng đơn</Text>
              </CardContent>
            </Card>

            <Card className="flex-1">
              <CardContent className="pt-4 items-center">
                <TrendingUp size={24} className="text-green-600 mb-2" />
                <Text className="text-2xl font-bold">{completedOrders}</Text>
                <Text className="text-xs text-muted-foreground text-center">Hoàn thành</Text>
              </CardContent>
            </Card>

            <Card className="flex-1">
              <CardContent className="pt-4 items-center">
                <Text className="text-lg font-bold text-primary mb-2">
                  {(totalSpent / 1000000).toFixed(1)}M
                </Text>
                <Text className="text-xs text-muted-foreground text-center">Tổng chi</Text>
              </CardContent>
            </Card>
          </View>

          {/* Contact Information */}
          <Card className="mb-4">
            <CardHeader>
              <CardTitle>Thông tin liên hệ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {user.email && (
                <View className="flex-row items-center">
                  <Mail size={18} className="text-muted-foreground mr-3" />
                  <Text className="flex-1">{user.email}</Text>
                </View>
              )}

              {user.phone && (
                <View className="flex-row items-center">
                  <Phone size={18} className="text-muted-foreground mr-3" />
                  <Text className="flex-1">{user.phone}</Text>
                </View>
              )}

              {user.address && (
                <View className="flex-row items-start">
                  <MapPin size={18} className="text-muted-foreground mr-3 mt-0.5" />
                  <Text className="flex-1">{user.address}</Text>
                </View>
              )}

              {user.dateOfBirth && (
                <View className="flex-row items-center">
                  <Calendar size={18} className="text-muted-foreground mr-3" />
                  <Text className="flex-1">
                    {formatDateByLocale({
                      value: user.dateOfBirth,
                      locales: 'vi-VN',
                      options: {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                      },
                    })}
                  </Text>
                </View>
              )}
            </CardContent>
          </Card>

          {/* Recent Orders */}
          {recentOrders.length > 0 && (
            <Card className="mb-4">
              <CardHeader>
                <View className="flex-row items-center justify-between">
                  <CardTitle>Đơn hàng gần đây</CardTitle>
                  <Pressable onPress={() => router.push('/(customer)/orders' as any)}>
                    <Text className="text-sm text-primary">Xem tất cả</Text>
                  </Pressable>
                </View>
              </CardHeader>
              <CardContent>
                {recentOrders.map((order: any, index: number) => (
                  <React.Fragment key={order.orderId}>
                    <Pressable 
                      onPress={() => router.push(`/(customer)/orders/${order.orderId}` as any)}
                      className="flex-row items-center justify-between py-3"
                    >
                      <View className="flex-1">
                        <Text className="font-medium">Đơn #{order.orderId}</Text>
                        <Text className="text-sm text-muted-foreground mt-1">
                          {formatDateByLocale({
                            value: order.orderDate,
                            locales: 'vi-VN',
                            options: {
                              year: 'numeric',
                              month: '2-digit',
                              day: '2-digit',
                            },
                          })}
                        </Text>
                      </View>
                      <View className="items-end">
                        <Text className="font-semibold">
                          {formatVndCurrency(order.totalAmount ?? 0)}
                        </Text>
                        <Badge variant={order.status === 'COMPLETED' ? 'default' : 'secondary'} className="mt-1">
                          <Text className="text-xs">{order.status}</Text>
                        </Badge>
                      </View>
                      <ArrowRight size={20} className="text-muted-foreground ml-2" />
                    </Pressable>
                    {index < recentOrders.length - 1 && <Separator />}
                  </React.Fragment>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Account Actions */}
          <Card className="mb-4">
            <CardContent className="pt-4 space-y-2">
              <Pressable 
                onPress={() => router.push('/(customer)/orders' as any)}
                className="flex-row items-center justify-between py-3"
              >
                <View className="flex-row items-center flex-1">
                  <ShoppingBag size={20} className="text-muted-foreground mr-3" />
                  <Text>Đơn hàng của tôi</Text>
                </View>
                <ArrowRight size={20} className="text-muted-foreground" />
              </Pressable>

              <Separator />

              <Pressable 
                onPress={() => router.push('/(customer)/reservation' as any)}
                className="flex-row items-center justify-between py-3"
              >
                <View className="flex-row items-center flex-1">
                  <Calendar size={20} className="text-muted-foreground mr-3" />
                  <Text>Đặt bàn của tôi</Text>
                </View>
                <ArrowRight size={20} className="text-muted-foreground" />
              </Pressable>

              <Separator />

              <Pressable 
                onPress={() => router.push('/(protected)/setting' as any)}
                className="flex-row items-center justify-between py-3"
              >
                <View className="flex-row items-center flex-1">
                  <Settings size={20} className="text-muted-foreground mr-3" />
                  <Text>Cài đặt</Text>
                </View>
                <ArrowRight size={20} className="text-muted-foreground" />
              </Pressable>
            </CardContent>
          </Card>

          {/* Logout Button */}
          <Button 
            variant="destructive" 
            onPress={handleLogout}
            className="mb-8"
          >
            <LogOut size={18} className="mr-2" />
            <Text>Đăng xuất</Text>
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
