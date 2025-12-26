import React, { useState, useMemo } from 'react';
import { View, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Text } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { OrderCard } from '@/components/order-card';
import { EmptyState } from '@/components/empty-state';
import { Search, Filter, ShoppingBag, RefreshCcw } from 'lucide-react-native';
import { useGetMyOrdersQuery } from '@/state/api';
import type { Order } from '@/state/types';

export default function CustomerOrdersScreen() {
  const router = useRouter();
  const { data: orders = [], isLoading, error, refetch } = useGetMyOrdersQuery();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [refreshing, setRefreshing] = useState(false);

  // Filter orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order: Order) => {
      // Search filter
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = 
        order.orderId.toLowerCase().includes(searchLower) ||
        order.deliveryAddress?.toLowerCase().includes(searchLower);

      // Status filter
      const matchesStatus = 
        statusFilter === 'all' || order.status === statusFilter;

      // Type filter
      const matchesType = 
        typeFilter === 'all' || order.orderType === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [orders, searchTerm, statusFilter, typeFilter]);

  // Statistics
  const statistics = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter((o: Order) => o.status === 'PENDING').length,
      active: orders.filter((o: Order) => 
        ['CONFIRMED', 'PREPARING', 'READY', 'DELIVERING'].includes(o.status)
      ).length,
      completed: orders.filter((o: Order) => o.status === 'COMPLETED').length,
    };
  }, [orders]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setTypeFilter('all');
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
          <Text className="mt-4 text-muted-foreground">Đang tải đơn hàng...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-destructive text-center mb-4">
            Không thể tải danh sách đơn hàng
          </Text>
          <Button onPress={() => refetch()}>
            <RefreshCcw size={16} className="mr-2" />
            <Text>Thử lại</Text>
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        className="flex-1"
      >
        {/* Header */}
        <View className="p-6 pb-4">
          <Text className="text-3xl font-bold mb-2">Đơn hàng của tôi</Text>
          <Text className="text-muted-foreground">
            Quản lý và theo dõi đơn hàng của bạn
          </Text>
        </View>

        {/* Statistics */}
        <View className="px-6 pb-4">
          <View className="flex-row flex-wrap gap-3">
            <Card className="flex-1 min-w-[150px]">
              <CardHeader className="pb-2">
                <CardDescription>Tổng đơn</CardDescription>
                <CardTitle className="text-2xl">{statistics.total}</CardTitle>
              </CardHeader>
            </Card>
            
            <Card className="flex-1 min-w-[150px]">
              <CardHeader className="pb-2">
                <CardDescription>Chờ xử lý</CardDescription>
                <CardTitle className="text-2xl text-yellow-600">
                  {statistics.pending}
                </CardTitle>
              </CardHeader>
            </Card>
            
            <Card className="flex-1 min-w-[150px]">
              <CardHeader className="pb-2">
                <CardDescription>Đang xử lý</CardDescription>
                <CardTitle className="text-2xl text-blue-600">
                  {statistics.active}
                </CardTitle>
              </CardHeader>
            </Card>
            
            <Card className="flex-1 min-w-[150px]">
              <CardHeader className="pb-2">
                <CardDescription>Hoàn thành</CardDescription>
                <CardTitle className="text-2xl text-green-600">
                  {statistics.completed}
                </CardTitle>
              </CardHeader>
            </Card>
          </View>
        </View>

        {/* Filters */}
        <Card className="mx-6 mb-4">
          <CardHeader>
            <CardTitle className="text-lg flex-row items-center">
              <Filter size={18} className="mr-2" />
              Bộ lọc
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Search */}
            <View>
              <Text className="text-sm font-medium mb-2">Tìm kiếm</Text>
              <View className="relative">
                <Input
                  placeholder="Tìm theo mã đơn, địa chỉ..."
                  value={searchTerm}
                  onChangeText={setSearchTerm}
                  className="pl-10"
                />
                <Search size={18} className="absolute left-3 top-3 text-muted-foreground" />
              </View>
            </View>

            {/* Status Filter */}
            <View>
              <Text className="text-sm font-medium mb-2">Trạng thái</Text>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem label="Tất cả trạng thái" value="all" />
                    <SelectItem label="Chờ xác nhận" value="PENDING" />
                    <SelectItem label="Đã xác nhận" value="CONFIRMED" />
                    <SelectItem label="Đang chuẩn bị" value="PREPARING" />
                    <SelectItem label="Sẵn sàng" value="READY" />
                    <SelectItem label="Đang giao" value="DELIVERING" />
                    <SelectItem label="Hoàn thành" value="COMPLETED" />
                    <SelectItem label="Đã hủy" value="CANCELLED" />
                  </SelectGroup>
                </SelectContent>
              </Select>
            </View>

            {/* Type Filter */}
            <View>
              <Text className="text-sm font-medium mb-2">Loại đơn hàng</Text>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả loại" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem label="Tất cả loại" value="all" />
                    <SelectItem label="Tại nhà hàng" value="DINE_IN" />
                    <SelectItem label="Mang đi" value="TAKEOUT" />
                    <SelectItem label="Giao hàng" value="DELIVERY" />
                  </SelectGroup>
                </SelectContent>
              </Select>
            </View>

            {/* Clear Filters */}
            {(searchTerm || statusFilter !== 'all' || typeFilter !== 'all') && (
              <Button variant="outline" onPress={handleClearFilters} className="w-full">
                <Text>Xóa bộ lọc</Text>
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Orders List */}
        <View className="px-6 pb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-semibold">
              Đơn hàng ({filteredOrders.length})
            </Text>
            <Button variant="ghost" size="sm" onPress={() => refetch()}>
              <RefreshCcw size={16} className="mr-2" />
              <Text>Làm mới</Text>
            </Button>
          </View>

          {filteredOrders.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="Không có đơn hàng nào"
              description={
                searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
                  ? 'Không tìm thấy đơn hàng phù hợp với bộ lọc'
                  : 'Bạn chưa có đơn hàng nào'
              }
              actionLabel={
                searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
                  ? 'Xóa bộ lọc'
                  : undefined
              }
              onAction={
                searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
                  ? handleClearFilters
                  : undefined
              }
            />
          ) : (
            filteredOrders.map((order: Order) => (
              <OrderCard
                key={order.orderId}
                order={order}
                onPress={() => router.push(`/(customer)/orders/${order.orderId}` as any)}
              />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
