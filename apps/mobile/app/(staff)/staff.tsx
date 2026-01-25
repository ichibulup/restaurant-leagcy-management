import React, { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import { Blank, Indicator } from '@/components/layout/indicator';
import {
  useGetAllOrderQuery,
  useUpdateOrderStatusMutation,
  useGetReservationsQuery,
  useUpdateReservationMutation,
  useGetAllTablesQuery,
  useUpdateTableMutation,
  useGetAllUsersQuery,
  useGetAllMenuItemsQuery,
} from '@/state/api';
import {
  formatCurrency,
  getArrayData,
  getOrderCode,
  getOrderDate,
  getOrderId,
  getOrderStatusValue,
  getOrderTotal,
  getOrderTypeValue,
  getRecordValue,
  getReservationDate,
  getReservationId,
  getReservationPartySize,
  getReservationStatusValue,
  getReservationTableNumber,
} from '@/lib/utils/formatters';
import {
  getOrderStatusLabel,
  getOrderStatusVariant,
  getOrderTypeLabel,
  getReservationStatusLabelStaff,
  getReservationStatusVariant,
  normalizeOrderStatus,
  normalizeReservationStatus,
} from '@/lib/utils/renderers';
import {
  CheckCircle,
  Clock,
  ClipboardList,
  CreditCard,
  Minus,
  Package,
  Plus,
  RefreshCcw,
  Search,
  ShoppingBag,
  Users,
  XCircle,
} from 'lucide-react-native';
import {
  MenuItemDataColumn,
  Order,
  OrderStatus,
  Reservation,
  ReservationStatus,
  TableDataColumn,
  TableStatus,
  User,
  UserRole,
} from 'lib/interfaces';

type OrderRecord = Partial<Order> & {
  customer?: Partial<User> | null;
  table?: Partial<TableDataColumn> | null;
  orderItems?: unknown[] | null;
};

type ReservationRecord = Partial<Reservation> & Record<string, unknown>;
type TableRecord = TableDataColumn & Record<string, unknown>;

type OrderFilterKey = 'all' | 'pending' | 'preparing' | 'ready' | 'completed';
type ReservationFilterKey = 'all' | 'pending' | 'confirmed' | 'seated';
type TableFilterKey = 'all' | 'available' | 'occupied' | 'reserved';

type PosItem = {
  id: string;
  name: string;
  price: number;
  category: string;
  isAvailable: boolean;
};

type PosCartItem = PosItem & { quantity: number };

const tableStatusConfig: Record<
  string,
  { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }
> = {
  available: { label: 'Trống', variant: 'secondary' },
  occupied: { label: 'Có khách', variant: 'default' },
  reserved: { label: 'Đã đặt', variant: 'outline' },
  maintenance: { label: 'Bảo trì', variant: 'destructive' },
  outOfOrder: { label: 'Ngưng', variant: 'destructive' },
};

const getTableStatus = (status?: unknown) => {
  const key = String(status ?? '')
    .trim()
    .replace(/[_\s-]/g, '')
    .toLowerCase();

  if (key === 'outoforder') return TableStatus.outOfOrder;
  if (key === 'maintenance') return TableStatus.maintenance;
  if (key === 'reserved') return TableStatus.reserved;
  if (key === 'occupied') return TableStatus.occupied;
  if (key === 'available') return TableStatus.available;
  return String(status ?? '');
};

export default function StaffScreen() {
  const router = useRouter();
  const alertDialog = useAlertDialog();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('orders');
  const [orderFilter, setOrderFilter] = useState<OrderFilterKey>('all');
  const [reservationFilter, setReservationFilter] = useState<ReservationFilterKey>('all');
  const [tableFilter, setTableFilter] = useState<TableFilterKey>('all');

  const [posSearch, setPosSearch] = useState('');
  const [posCategory, setPosCategory] = useState<string | null>(null);
  const [posTable, setPosTable] = useState<string>('');
  const [posCart, setPosCart] = useState<PosCartItem[]>([]);

  const { data: ordersData, isLoading: isLoadingOrders, refetch: refetchOrders } = useGetAllOrderQuery();
  const { data: reservationsData, isLoading: isLoadingReservations, refetch: refetchReservations } = useGetReservationsQuery();
  const { data: tablesData, isLoading: isLoadingTables, refetch: refetchTables } = useGetAllTablesQuery();
  const { data: usersData, isLoading: isLoadingUsers, refetch: refetchUsers } = useGetAllUsersQuery();
  const { data: menuData, isLoading: isLoadingMenu, refetch: refetchMenu } = useGetAllMenuItemsQuery();

  const [updateOrderStatus, { isLoading: isUpdatingOrder }] = useUpdateOrderStatusMutation();
  const [updateReservation] = useUpdateReservationMutation();
  const [updateTable, { isLoading: isUpdatingTable }] = useUpdateTableMutation();

  const orders = useMemo(() => getArrayData<OrderRecord>(ordersData), [ordersData]);
  const reservations = useMemo(
    () => getArrayData<ReservationRecord>(reservationsData),
    [reservationsData]
  );
  const tables = useMemo(() => getArrayData<TableRecord>(tablesData), [tablesData]);
  const customers = useMemo(() => {
    const list = getArrayData<User>(usersData);
    return list.filter((user) => user.role === UserRole.customer);
  }, [usersData]);
  const menuItems = useMemo(
    () => getArrayData<MenuItemDataColumn>(menuData),
    [menuData]
  );

  const isBootLoading =
    isLoadingOrders &&
    isLoadingReservations &&
    isLoadingTables &&
    orders.length === 0 &&
    reservations.length === 0 &&
    tables.length === 0;

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'all') return orders;
    return orders.filter((order) => {
      const status = normalizeOrderStatus(getOrderStatusValue(order));
      if (!status) return false;
      if (orderFilter === 'pending') return status === OrderStatus.pending;
      if (orderFilter === 'preparing') return status === OrderStatus.confirmed || status === OrderStatus.preparing;
      if (orderFilter === 'ready') return status === OrderStatus.ready || status === OrderStatus.served;
      if (orderFilter === 'completed') return status === OrderStatus.completed;
      return true;
    });
  }, [orders, orderFilter]);

  const filteredReservations = useMemo(() => {
    if (reservationFilter === 'all') return reservations;
    return reservations.filter((reservation) => {
      const status = normalizeReservationStatus(getReservationStatusValue(reservation));
      if (!status) return false;
      if (reservationFilter === 'pending') return status === ReservationStatus.pending;
      if (reservationFilter === 'confirmed') return status === ReservationStatus.confirmed;
      if (reservationFilter === 'seated') return status === ReservationStatus.seated;
      return true;
    });
  }, [reservations, reservationFilter]);

  const filteredTables = useMemo(() => {
    if (tableFilter === 'all') return tables;
    return tables.filter((table) => {
      const status = getTableStatus(table.status);
      if (tableFilter === 'available') return status === TableStatus.available;
      if (tableFilter === 'occupied') return status === TableStatus.occupied;
      if (tableFilter === 'reserved') return status === TableStatus.reserved;
      return true;
    });
  }, [tables, tableFilter]);

  const stats = useMemo(() => {
    const pendingOrders = orders.filter((order) => {
      const status = normalizeOrderStatus(getOrderStatusValue(order));
      return status === OrderStatus.pending;
    }).length;

    const activeOrders = orders.filter((order) => {
      const status = normalizeOrderStatus(getOrderStatusValue(order));
      return status === OrderStatus.confirmed || status === OrderStatus.preparing || status === OrderStatus.ready;
    }).length;

    const pendingReservations = reservations.filter((reservation) => {
      const status = normalizeReservationStatus(getReservationStatusValue(reservation));
      return status === ReservationStatus.pending;
    }).length;

    const activeTables = tables.filter((table) => {
      const status = getTableStatus(table.status);
      return status === TableStatus.occupied || status === TableStatus.reserved;
    }).length;

    const revenue = orders.reduce((sum, order) => {
      const status = normalizeOrderStatus(getOrderStatusValue(order));
      if (status === OrderStatus.completed) {
        return sum + getOrderTotal(order);
      }
      return sum;
    }, 0);

    return {
      pendingOrders,
      activeOrders,
      pendingReservations,
      activeTables,
      revenue,
    };
  }, [orders, reservations, tables]);

  const menuCategories = useMemo(() => {
    const set = new Set<string>();
    menuItems.forEach((item) => {
      const name = item.category?.name || 'Khác';
      if (name) set.add(name);
    });
    const list = Array.from(set);
    return list.length > 0 ? list : ['Khác'];
  }, [menuItems]);

  const posItems = useMemo<PosItem[]>(() => {
    return menuItems.map((item) => ({
      id: item.id,
      name: item.name,
      price: Number(item.price || 0),
      category: item.category?.name || 'Khác',
      isAvailable: Boolean(item.isAvailable),
    }));
  }, [menuItems]);

  const filteredPosItems = useMemo(() => {
    return posItems.filter((item) => {
      const matchesCategory = posCategory ? item.category === posCategory : true;
      const matchesSearch = item.name.toLowerCase().includes(posSearch.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [posItems, posCategory, posSearch]);

  const posSubtotal = posCart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const posTax = posSubtotal * 0.1;
  const posTotal = posSubtotal + posTax;

  const availableTables = useMemo(
    () =>
      tables.filter((table) => getTableStatus(table.status) === TableStatus.available),
    [tables]
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      refetchOrders(),
      refetchReservations(),
      refetchTables(),
      refetchUsers(),
      refetchMenu(),
    ]);
    setRefreshing(false);
  };

  const confirmAction = (title: string, description: string, onConfirm: () => void) => {
    alertDialog.showAlert({
      title,
      description,
      actions: [
        { label: 'Hủy', isCancel: true },
        { label: 'Đồng ý', onPress: onConfirm },
      ],
    });
  };

  const handleOrderUpdate = async (id: string, status: OrderStatus) => {
    if (!id) return;
    try {
      await updateOrderStatus({ id, status }).unwrap();
      refetchOrders();
    } catch (error: any) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: error?.data?.message || 'Không thể cập nhật đơn hàng',
      });
    }
  };

  const handleReservationUpdate = async (id: string, status: ReservationStatus) => {
    if (!id) return;
    try {
      await updateReservation({ id, status }).unwrap();
      refetchReservations();
    } catch (error: any) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: error?.data?.message || 'Không thể cập nhật đặt bàn',
      });
    }
  };

  const handleTableUpdate = async (id: string, status: TableStatus) => {
    if (!id) return;
    try {
      await updateTable({ id, data: { status } }).unwrap();
      refetchTables();
    } catch (error: any) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: error?.data?.message || 'Không thể cập nhật bàn',
      });
    }
  };

  const addPosItem = (item: PosItem) => {
    if (!item.isAvailable) return;
    setPosCart((prev) => {
      const existing = prev.find((entry) => entry.id === item.id);
      if (existing) {
        return prev.map((entry) =>
          entry.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const updatePosQuantity = (id: string, delta: number) => {
    setPosCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const resetPosCart = () => {
    setPosCart([]);
    setPosTable('');
  };

  if (isBootLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <Indicator text="Đang tải dữ liệu nhân viên..." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />

      <View className="absolute -top-24 -right-16 h-44 w-44 rounded-full bg-amber-200/40" />
      <View className="absolute top-36 -left-24 h-56 w-56 rounded-full bg-emerald-200/30" />

      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        className="flex-1"
      >
        <View className="px-6 pt-6 pb-4">
          <Text className="text-3xl font-extrabold">Trung tâm nhân viên</Text>
          <Text className="text-muted-foreground">
            Xử lý đơn, check-in đặt bàn và quản lý ca làm ngay trên điện thoại.
          </Text>
        </View>

        <View className="px-6 pb-5">
          <Card className="border-transparent bg-primary/10">
            <CardHeader className="pb-2">
              <View className="flex-row items-center justify-between">
                <CardTitle className="text-base">Ca hiện tại</CardTitle>
                <Badge variant="outline">
                  <Text className="text-xs">Online</Text>
                </Badge>
              </View>
              <CardDescription>Quầy chính • 09:00 - 17:00</CardDescription>
            </CardHeader>
            <CardContent className="gap-3">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-muted-foreground">Đơn cần xử lý</Text>
                <Text className="text-sm font-semibold">{stats.pendingOrders}</Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-muted-foreground">Đặt bàn chờ</Text>
                <Text className="text-sm font-semibold">{stats.pendingReservations}</Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-muted-foreground">Bàn đang phục vụ</Text>
                <Text className="text-sm font-semibold">{stats.activeTables}</Text>
              </View>
            </CardContent>
          </Card>
        </View>

        <View className="px-6 pb-4">
          <View className="flex-row flex-wrap gap-3">
            <Card className="min-w-[45%] flex-1">
              <CardContent className="items-center pt-4">
                <ClipboardList size={20} className="mb-2 text-primary" />
                <Text className="text-xl font-bold">{stats.pendingOrders}</Text>
                <Text className="text-xs text-muted-foreground">Đơn chờ</Text>
              </CardContent>
            </Card>
            <Card className="min-w-[45%] flex-1">
              <CardContent className="items-center pt-4">
                <Clock size={20} className="mb-2 text-orange-600" />
                <Text className="text-xl font-bold">{stats.pendingReservations}</Text>
                <Text className="text-xs text-muted-foreground">Đặt bàn</Text>
              </CardContent>
            </Card>
            <Card className="min-w-[45%] flex-1">
              <CardContent className="items-center pt-4">
                <Users size={20} className="mb-2 text-emerald-600" />
                <Text className="text-xl font-bold">{stats.activeTables}</Text>
                <Text className="text-xs text-muted-foreground">Bàn có khách</Text>
              </CardContent>
            </Card>
            <Card className="min-w-[45%] flex-1">
              <CardContent className="items-center pt-4">
                <CreditCard size={20} className="mb-2 text-purple-600" />
                <Text className="text-base font-bold">
                  {formatCurrency({ value: stats.revenue })}
                </Text>
                <Text className="text-xs text-muted-foreground">Doanh thu</Text>
              </CardContent>
            </Card>
          </View>
        </View>

        <View className="px-6 pb-4">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-2">
              {[
                { key: 'orders', label: 'Đơn hàng', icon: ClipboardList },
                { key: 'reservations', label: 'Đặt bàn', icon: Clock },
                { key: 'tables', label: 'Bàn', icon: Users },
                { key: 'pos', label: 'POS', icon: ShoppingBag },
                { key: 'tasks', label: 'Nhiệm vụ', icon: Package },
                { key: 'schedule', label: 'Lịch', icon: CheckCircle },
                { key: 'customers', label: 'Khách', icon: Users },
              ].map((item) => (
                <Pressable
                  key={item.key}
                  onPress={() => setActiveTab(item.key)}
                  className={`flex-row items-center gap-2 rounded-full border px-4 py-2 ${
                    activeTab === item.key
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-background'
                  }`}
                >
                  <item.icon size={14} className={activeTab === item.key ? 'text-primary' : 'text-muted-foreground'} />
                  <Text className="text-xs font-medium">{item.label}</Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </View>

        <View className="px-6 pb-8">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <TabsList className="bg-muted/60">
                <TabsTrigger value="orders">
                  <Text>Đơn hàng</Text>
                </TabsTrigger>
                <TabsTrigger value="reservations">
                  <Text>Đặt bàn</Text>
                </TabsTrigger>
                <TabsTrigger value="tables">
                  <Text>Bàn</Text>
                </TabsTrigger>
                <TabsTrigger value="pos">
                  <Text>POS</Text>
                </TabsTrigger>
                <TabsTrigger value="tasks">
                  <Text>Nhiệm vụ</Text>
                </TabsTrigger>
                <TabsTrigger value="schedule">
                  <Text>Lịch</Text>
                </TabsTrigger>
                <TabsTrigger value="customers">
                  <Text>Khách</Text>
                </TabsTrigger>
              </TabsList>
            </ScrollView>

            <TabsContent value="orders" className="mt-4">
              <View className="flex-row gap-2 pb-4">
                {[
                  { key: 'all', label: 'Tất cả' },
                  { key: 'pending', label: 'Chờ xác nhận' },
                  { key: 'preparing', label: 'Đang chuẩn bị' },
                  { key: 'ready', label: 'Sẵn sàng' },
                  { key: 'completed', label: 'Hoàn thành' },
                ].map((item) => (
                  <Button
                    key={item.key}
                    size="sm"
                    variant={orderFilter === item.key ? 'default' : 'outline'}
                    onPress={() => setOrderFilter(item.key as OrderFilterKey)}
                  >
                    <Text>{item.label}</Text>
                  </Button>
                ))}
              </View>

              {filteredOrders.length === 0 ? (
                <Blank
                  icon={ClipboardList}
                  title="Chưa có đơn phù hợp"
                  description="Đơn hàng sẽ xuất hiện khi khách đặt món."
                  className="py-8"
                />
              ) : (
                filteredOrders.map((order, index) => {
                  const orderId = getOrderId(order);
                  const statusKey = normalizeOrderStatus(getOrderStatusValue(order));
                  const createdAt = getOrderDate(order);
                  const orderType = getOrderTypeValue(order);
                  const total = getOrderTotal(order);
                  const customerName = getRecordValue(order as Record<string, unknown>, 'customerName', 'customer_name');
                  const tableNumber = order.table?.tableNumber ?? getRecordValue(order as Record<string, unknown>, 'tableNumber');
                  const orderKey = orderId || getOrderCode(order) || `${index}-${String(createdAt ?? '')}`;

                  return (
                    <Card key={orderKey} className="mb-4">
                      <CardHeader>
                        <View className="flex-row items-center justify-between">
                          <View className="flex-1">
                            <CardTitle className="text-base">
                              #{getOrderCode(order).slice(-8).toUpperCase()}
                            </CardTitle>
                            <CardDescription className="mt-1">
                              {getOrderTypeLabel(orderType)} • {customerName || 'Khách lẻ'}
                            </CardDescription>
                          </View>
                          <Badge variant={getOrderStatusVariant(statusKey)}>
                            <Text className="text-xs">{getOrderStatusLabel(statusKey)}</Text>
                          </Badge>
                        </View>
                      </CardHeader>
                      <CardContent className="gap-3">
                        <View className="flex-row items-center justify-between">
                          <Text className="text-sm text-muted-foreground">
                            {createdAt ? new Date(createdAt as string | number).toLocaleString('vi-VN') : '---'}
                          </Text>
                          <Text className="text-sm font-semibold">{formatCurrency({ value: total })}</Text>
                        </View>
                        {tableNumber ? (
                          <Text className="text-sm text-muted-foreground">Bàn {tableNumber}</Text>
                        ) : null}
                        <Separator />
                        {statusKey === OrderStatus.pending && (
                          <View className="flex-row gap-2">
                            <Button
                              className="flex-1"
                              disabled={isUpdatingOrder}
                              onPress={() =>
                                confirmAction(
                                  'Xác nhận đơn',
                                  'Bạn muốn xác nhận đơn hàng này?',
                                  () => handleOrderUpdate(orderId, OrderStatus.confirmed)
                                )
                              }
                            >
                              <Text>Xác nhận</Text>
                            </Button>
                            <Button
                              variant="outline"
                              className="flex-1"
                              disabled={isUpdatingOrder}
                              onPress={() =>
                                confirmAction(
                                  'Hủy đơn',
                                  'Hủy đơn hàng này?',
                                  () => handleOrderUpdate(orderId, OrderStatus.cancelled)
                                )
                              }
                            >
                              <Text>Hủy</Text>
                            </Button>
                          </View>
                        )}
                        {statusKey === OrderStatus.confirmed && (
                          <Button
                            disabled={isUpdatingOrder}
                            onPress={() =>
                              confirmAction(
                                'Bắt đầu chuẩn bị',
                                'Chuyển đơn sang trạng thái đang chuẩn bị?',
                                () => handleOrderUpdate(orderId, OrderStatus.preparing)
                              )
                            }
                          >
                            <Text>Đang chuẩn bị</Text>
                          </Button>
                        )}
                        {statusKey === OrderStatus.preparing && (
                          <Button
                            disabled={isUpdatingOrder}
                            onPress={() =>
                              confirmAction(
                                'Sẵn sàng phục vụ',
                                'Chuyển đơn sang trạng thái sẵn sàng?',
                                () => handleOrderUpdate(orderId, OrderStatus.ready)
                              )
                            }
                          >
                            <Text>Sẵn sàng</Text>
                          </Button>
                        )}
                        {statusKey === OrderStatus.ready && (
                          <Button
                            disabled={isUpdatingOrder}
                            onPress={() =>
                              confirmAction(
                                'Hoàn thành đơn',
                                'Xác nhận đơn đã hoàn thành?',
                                () => handleOrderUpdate(orderId, OrderStatus.completed)
                              )
                            }
                          >
                            <Text>Hoàn thành</Text>
                          </Button>
                        )}
                        {(statusKey === OrderStatus.completed || statusKey === OrderStatus.cancelled) && (
                          <Button variant="outline" disabled>
                            <Text>{statusKey === OrderStatus.completed ? 'Đã hoàn thành' : 'Đã hủy'}</Text>
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </TabsContent>

            <TabsContent value="reservations" className="mt-4">
              <View className="flex-row gap-2 pb-4">
                {[
                  { key: 'all', label: 'Tất cả' },
                  { key: 'pending', label: 'Chờ duyệt' },
                  { key: 'confirmed', label: 'Đã xác nhận' },
                  { key: 'seated', label: 'Đang ngồi' },
                ].map((item) => (
                  <Button
                    key={item.key}
                    size="sm"
                    variant={reservationFilter === item.key ? 'default' : 'outline'}
                    onPress={() => setReservationFilter(item.key as ReservationFilterKey)}
                  >
                    <Text>{item.label}</Text>
                  </Button>
                ))}
              </View>

              {filteredReservations.length === 0 ? (
                <Blank
                  icon={CheckCircle}
                  title="Chưa có đặt bàn"
                  description="Danh sách đặt bàn trống theo bộ lọc hiện tại."
                  className="py-8"
                />
              ) : (
                filteredReservations.map((reservation, index) => {
                  const reservationId = getReservationId(reservation);
                  const statusKey = normalizeReservationStatus(getReservationStatusValue(reservation));
                  const reservationDateValue = getReservationDate(reservation);
                  const reservationDate = reservationDateValue
                    ? new Date(reservationDateValue as string | Date)
                    : null;
                  const dateLabel = reservationDate
                    ? reservationDate.toLocaleDateString('vi-VN', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                    : 'Không rõ ngày';
                  const timeLabel = reservationDate
                    ? reservationDate.toLocaleTimeString('vi-VN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '--:--';
                  const tableNumber = getReservationTableNumber(reservation);
                  const customerName = getRecordValue(reservation, 'customerName', 'customer_name');
                  const customerPhone = getRecordValue(reservation, 'customerPhone', 'customer_phone');
                  const reservationKey =
                    reservationId || `${index}-${String(reservationDateValue ?? '')}`;

                  return (
                    <Card key={reservationKey} className="mb-4">
                      <CardHeader>
                        <View className="flex-row items-center justify-between">
                          <View className="flex-1">
                            <CardTitle className="text-base">
                              {customerName || 'Khách đặt bàn'}
                            </CardTitle>
                            <CardDescription className="mt-1">
                              #{reservationId?.slice(-8).toUpperCase() || '---'}
                            </CardDescription>
                          </View>
                          <Badge variant={getReservationStatusVariant(statusKey)}>
                            <Text className="text-xs">
                              {getReservationStatusLabelStaff(statusKey)}
                            </Text>
                          </Badge>
                        </View>
                      </CardHeader>
                      <CardContent className="gap-3">
                        <View className="flex-row items-center justify-between">
                          <Text className="text-sm text-muted-foreground">{dateLabel}</Text>
                          <Text className="text-sm text-muted-foreground">{timeLabel}</Text>
                        </View>
                        <View className="flex-row items-center justify-between">
                          <Text className="text-sm text-muted-foreground">
                            {getReservationPartySize(reservation)} người
                          </Text>
                          <Text className="text-sm text-muted-foreground">
                            Bàn {tableNumber || 'TBD'}
                          </Text>
                        </View>
                        {customerPhone ? (
                          <Text className="text-sm text-muted-foreground">{customerPhone}</Text>
                        ) : null}
                        <Separator />
                        {statusKey === ReservationStatus.pending && (
                          <View className="flex-row gap-2">
                            <Button
                              className="flex-1"
                              onPress={() =>
                                confirmAction(
                                  'Xác nhận đặt bàn',
                                  'Bạn muốn xác nhận đơn đặt bàn này?',
                                  () => handleReservationUpdate(reservationId, ReservationStatus.confirmed)
                                )
                              }
                            >
                              <Text>Xác nhận</Text>
                            </Button>
                            <Button
                              variant="outline"
                              className="flex-1"
                              onPress={() =>
                                confirmAction(
                                  'Từ chối đặt bàn',
                                  'Bạn muốn từ chối đơn đặt bàn này?',
                                  () => handleReservationUpdate(reservationId, ReservationStatus.cancelled)
                                )
                              }
                            >
                              <XCircle size={16} className="mr-2" />
                              <Text>Từ chối</Text>
                            </Button>
                          </View>
                        )}
                        {statusKey === ReservationStatus.confirmed && (
                          <Button
                            onPress={() =>
                              confirmAction(
                                'Check-in khách',
                                'Xác nhận khách đã check-in?',
                                () => handleReservationUpdate(reservationId, ReservationStatus.seated)
                              )
                            }
                          >
                            <Text>Check-in khách</Text>
                          </Button>
                        )}
                        {statusKey === ReservationStatus.seated && (
                          <Button variant="outline" disabled>
                            <Text>Đang ngồi</Text>
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </TabsContent>

            <TabsContent value="tables" className="mt-4">
              <View className="flex-row gap-2 pb-4">
                {[
                  { key: 'all', label: 'Tất cả' },
                  { key: 'available', label: 'Trống' },
                  { key: 'occupied', label: 'Có khách' },
                  { key: 'reserved', label: 'Đã đặt' },
                ].map((item) => (
                  <Button
                    key={item.key}
                    size="sm"
                    variant={tableFilter === item.key ? 'default' : 'outline'}
                    onPress={() => setTableFilter(item.key as TableFilterKey)}
                  >
                    <Text>{item.label}</Text>
                  </Button>
                ))}
              </View>

              {filteredTables.length === 0 ? (
                <Blank
                  icon={Users}
                  title="Chưa có bàn"
                  description="Danh sách bàn trống theo bộ lọc hiện tại."
                  className="py-8"
                />
              ) : (
                filteredTables.map((table) => {
                  const statusKey = getTableStatus(table.status);
                  const status = tableStatusConfig[statusKey] || {
                    label: String(table.status || '---'),
                    variant: 'secondary' as const,
                  };

                  return (
                    <Card key={table.id} className="mb-4">
                      <CardHeader>
                        <View className="flex-row items-center justify-between">
                          <CardTitle className="text-base">Bàn {table.tableNumber}</CardTitle>
                          <Badge variant={status.variant}>
                            <Text className="text-xs">{status.label}</Text>
                          </Badge>
                        </View>
                        <CardDescription>
                          {table.location || 'Khu vực chưa đặt tên'} • {table.capacity || 0} chỗ
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="gap-3">
                        <View className="flex-row items-center justify-between">
                          <Text className="text-sm text-muted-foreground">Đặt bàn</Text>
                          <Text className="text-sm font-semibold">{table._count?.reservations ?? 0}</Text>
                        </View>
                        <Separator />
                        <View className="flex-row gap-2">
                          <Button
                            className="flex-1"
                            disabled={isUpdatingTable}
                            onPress={() =>
                              confirmAction(
                                'Check-in bàn',
                                'Chuyển bàn sang trạng thái có khách?',
                                () => handleTableUpdate(table.id, TableStatus.occupied)
                              )
                            }
                          >
                            <Text>Check-in</Text>
                          </Button>
                          <Button
                            variant="outline"
                            className="flex-1"
                            disabled={isUpdatingTable}
                            onPress={() =>
                              confirmAction(
                                'Giải phóng bàn',
                                'Chuyển bàn sang trạng thái trống?',
                                () => handleTableUpdate(table.id, TableStatus.available)
                              )
                            }
                          >
                            <Text>Trống</Text>
                          </Button>
                        </View>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </TabsContent>

            <TabsContent value="pos" className="mt-4">
              <Card className="mb-4">
                <CardHeader>
                  <CardTitle className="text-base">POS nhanh</CardTitle>
                  <CardDescription>Chọn món, tạo đơn nhanh tại quầy.</CardDescription>
                </CardHeader>
                <CardContent className="gap-4">
                  <View className="relative">
                    <Search size={16} className="absolute left-3 top-3 text-muted-foreground" />
                    <Input
                      value={posSearch}
                      onChangeText={setPosSearch}
                      placeholder="Tìm món ăn..."
                      className="pl-10"
                    />
                  </View>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View className="flex-row gap-2">
                      {menuCategories.map((category) => (
                        <Button
                          key={category}
                          size="sm"
                          variant={posCategory === category ? 'default' : 'outline'}
                          onPress={() => setPosCategory(category)}
                        >
                          <Text>{category}</Text>
                        </Button>
                      ))}
                      <Button
                        size="sm"
                        variant={posCategory === null ? 'default' : 'outline'}
                        onPress={() => setPosCategory(null)}
                      >
                        <Text>Tất cả</Text>
                      </Button>
                    </View>
                  </ScrollView>
                </CardContent>
              </Card>

              <View className="flex-row flex-wrap gap-3">
                {isLoadingMenu && (
                  <View className="w-full py-6">
                    <Indicator text="Đang tải menu..." />
                  </View>
                )}
                {!isLoadingMenu && filteredPosItems.length === 0 && (
                  <Blank
                    icon={ShoppingBag}
                    title="Không tìm thấy món"
                    description="Hãy thử đổi bộ lọc hoặc từ khóa."
                    className="py-6"
                  />
                )}
                {filteredPosItems.map((item) => (
                  <Pressable
                    key={item.id}
                    className={`w-[48%] rounded-xl border border-border bg-card p-3 ${
                      item.isAvailable ? '' : 'opacity-50'
                    }`}
                    onPress={() => addPosItem(item)}
                  >
                    <Text className="text-sm font-semibold">{item.name}</Text>
                    <Text className="text-xs text-muted-foreground mt-1">{item.category}</Text>
                    <View className="mt-3 flex-row items-center justify-between">
                      <Text className="text-sm font-semibold">
                        {formatCurrency({ value: item.price })}
                      </Text>
                      {!item.isAvailable && (
                        <Badge variant="destructive">
                          <Text className="text-[10px]">Hết</Text>
                        </Badge>
                      )}
                    </View>
                  </Pressable>
                ))}
              </View>

              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-base">Đơn tạm</CardTitle>
                  <CardDescription>Kiểm tra món và gửi xác nhận.</CardDescription>
                </CardHeader>
                <CardContent className="gap-4">
                  <Select value={posTable} onValueChange={setPosTable}>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn bàn phục vụ" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableTables.length === 0 && (
                        <SelectItem value="none" disabled>
                          Không có bàn trống
                        </SelectItem>
                      )}
                      {availableTables.map((table) => (
                        <SelectItem key={table.id} value={table.tableNumber}>
                          Bàn {table.tableNumber}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {posCart.length === 0 ? (
                    <Blank
                      icon={Package}
                      title="Chưa có món"
                      description="Chạm món để thêm vào đơn."
                      className="py-4"
                    />
                  ) : (
                    <View className="gap-3">
                      {posCart.map((item) => (
                        <View key={item.id} className="flex-row items-center justify-between">
                          <View className="flex-1">
                            <Text className="text-sm font-semibold">{item.name}</Text>
                            <Text className="text-xs text-muted-foreground">
                              {formatCurrency({ value: item.price })}
                            </Text>
                          </View>
                          <View className="flex-row items-center gap-2">
                            <Button size="icon" variant="outline" onPress={() => updatePosQuantity(item.id, -1)}>
                              <Minus size={14} />
                            </Button>
                            <Text className="text-sm font-semibold">{item.quantity}</Text>
                            <Button size="icon" onPress={() => updatePosQuantity(item.id, 1)}>
                              <Plus size={14} />
                            </Button>
                          </View>
                        </View>
                      ))}
                      <Separator />
                      <View className="flex-row items-center justify-between">
                        <Text className="text-sm text-muted-foreground">Tạm tính</Text>
                        <Text className="text-sm font-semibold">
                          {formatCurrency({ value: posSubtotal })}
                        </Text>
                      </View>
                      <View className="flex-row items-center justify-between">
                        <Text className="text-sm text-muted-foreground">Thuế (10%)</Text>
                        <Text className="text-sm font-semibold">
                          {formatCurrency({ value: posTax })}
                        </Text>
                      </View>
                      <View className="flex-row items-center justify-between">
                        <Text className="text-sm font-semibold">Tổng cộng</Text>
                        <Text className="text-sm font-semibold">
                          {formatCurrency({ value: posTotal })}
                        </Text>
                      </View>
                    </View>
                  )}
                  <View className="flex-row gap-2">
                    <Button
                      className="flex-1"
                      disabled={posCart.length === 0}
                      onPress={() =>
                        confirmAction(
                          'Gửi đơn tạm',
                          'Tạo đơn tạm trên hệ thống để tiếp tục xử lý?',
                          resetPosCart
                        )
                      }
                    >
                      <Text>Tạo đơn</Text>
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                      disabled={posCart.length === 0}
                      onPress={resetPosCart}
                    >
                      <Text>Xóa</Text>
                    </Button>
                  </View>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tasks" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Nhiệm vụ hôm nay</CardTitle>
                  <CardDescription>Ưu tiên xử lý những việc quan trọng.</CardDescription>
                </CardHeader>
                <CardContent className="gap-4">
                  {[
                    {
                      title: 'Dọn khu vực sảnh A',
                      description: 'Kiểm tra bàn ghế và vệ sinh khu vực.',
                      priority: 'Cao',
                      time: '09:30',
                    },
                    {
                      title: 'Phục vụ bàn 12',
                      description: 'Chuẩn bị món và theo dõi yêu cầu khách.',
                      priority: 'Gấp',
                      time: '10:15',
                    },
                    {
                      title: 'Cập nhật POS',
                      description: 'Kiểm tra món mới và giá khuyến mãi.',
                      priority: 'Trung bình',
                      time: '11:00',
                    },
                  ].map((task) => (
                    <View key={task.title} className="rounded-xl border border-border bg-card p-3">
                      <View className="flex-row items-center justify-between">
                        <Text className="text-sm font-semibold">{task.title}</Text>
                        <Badge variant={task.priority === 'Gấp' ? 'destructive' : 'secondary'}>
                          <Text className="text-[10px]">{task.priority}</Text>
                        </Badge>
                      </View>
                      <Text className="text-xs text-muted-foreground mt-1">{task.description}</Text>
                      <Text className="text-xs text-muted-foreground mt-2">Hạn: {task.time}</Text>
                    </View>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="schedule" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Lịch làm việc</CardTitle>
                  <CardDescription>Ca và lịch họp trong tuần.</CardDescription>
                </CardHeader>
                <CardContent className="gap-4">
                  {[
                    {
                      title: 'Ca sáng',
                      date: 'Hôm nay',
                      time: '09:00 - 17:00',
                      location: 'Quầy chính',
                    },
                    {
                      title: 'Họp đầu ca',
                      date: 'Thứ 4',
                      time: '08:30 - 09:00',
                      location: 'Phòng họp',
                    },
                    {
                      title: 'Ca chiều',
                      date: 'Thứ 5',
                      time: '14:00 - 22:00',
                      location: 'Khu B',
                    },
                  ].map((event) => (
                    <View key={event.title} className="rounded-xl border border-border bg-card p-3">
                      <Text className="text-sm font-semibold">{event.title}</Text>
                      <Text className="text-xs text-muted-foreground mt-1">
                        {event.date} • {event.time}
                      </Text>
                      <Text className="text-xs text-muted-foreground mt-1">{event.location}</Text>
                    </View>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="customers" className="mt-4">
              <View className="flex-row items-center justify-between pb-4">
                <Text className="text-base font-semibold">Khách hàng gần đây</Text>
                <Button variant="outline" size="sm" onPress={() => refetchUsers()}>
                  <RefreshCcw size={14} className="mr-2" />
                  <Text>Làm mới</Text>
                </Button>
              </View>

              {isLoadingUsers ? (
                <Indicator text="Đang tải khách hàng..." />
              ) : customers.length === 0 ? (
                <Blank
                  icon={Users}
                  title="Chưa có dữ liệu khách"
                  description="Danh sách khách sẽ hiển thị tại đây."
                  className="py-8"
                />
              ) : (
                customers.slice(0, 8).map((customer) => (
                  <Card key={customer.id} className="mb-3">
                    <CardContent className="gap-2">
                      <View className="flex-row items-center justify-between">
                        <Text className="text-sm font-semibold">
                          {customer.fullName || customer.email}
                        </Text>
                        <Badge variant="outline">
                          <Text className="text-[10px]">
                            {Number(customer.totalOrders || 0)} đơn
                          </Text>
                        </Badge>
                      </View>
                      <Text className="text-xs text-muted-foreground">
                        {customer.phoneNumber || customer.email}
                      </Text>
                      <Text className="text-xs text-muted-foreground">
                        Điểm thưởng: {Number(customer.loyaltyPoints || 0)}
                      </Text>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          </Tabs>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
