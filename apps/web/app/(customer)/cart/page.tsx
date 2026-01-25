"use client"

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/hooks/use-cart";
import { useUser } from "@/hooks/use-user";
import { useGetMyOrderQuery, useGetReservationsQuery } from "@/state/api";
import {
  CartItem,
  Order,
  OrderItem,
  OrderStatus,
  OrderType,
  Reservation,
  ReservationStatus,
} from "@/lib/interfaces";
import { formatCurrency } from "@/lib/utils/formatters";
import { normalizeReservationStatus } from "@/lib/utils/renderers";
import {
  Gift,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
} from "lucide-react";

const coerceNumber = (value: unknown) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

const formatMoney = (value: number | string) => formatCurrency({ value });

const getOrderItemName = (item: Record<string, any>) =>
  item?.menuItem?.name ?? item?.itemName ?? item?.name ?? "Món ăn";

const getOrderItemQuantity = (item: Record<string, any>) =>
  Math.max(1, Math.floor(coerceNumber(item?.quantity ?? 1)));

const getOrderItemUnitPrice = (item: Record<string, any>) =>
  coerceNumber(item?.unitPrice ?? item?.price ?? 0);

const getOrderItemTotal = (item: Record<string, any>) => {
  const totalValue = item?.totalPrice ?? item?.subtotal ?? item?.total;
  if (totalValue !== undefined && totalValue !== null) {
    return coerceNumber(totalValue);
  }
  return getOrderItemUnitPrice(item) * getOrderItemQuantity(item);
};

const getCartItemTotal = (item: CartItem) => {
  const totalValue = item.totalPrice ?? coerceNumber(item.unitPrice) * item.quantity;
  return coerceNumber(totalValue);
};

const isCheckedInReservation = (status?: unknown) =>
  normalizeReservationStatus(status) === ReservationStatus.seated;

const getReservationRestaurantName = (reservation: Reservation | null) => {
  if (!reservation) return "Chưa xác định";
  const record = reservation as Record<string, any>;
  return (
    record?.restaurant?.name ??
    record?.restaurantName ??
    record?.restaurant?.displayName ??
    "Chưa xác định"
  );
};

const getReservationTableLabel = (reservation: Reservation | null) => {
  if (!reservation) return "Chưa xác định";
  const record = reservation as Record<string, any>;
  return (
    record?.table?.tableNumber ??
    record?.tableNumber ??
    record?.table?.name ??
    "Chưa xác định"
  );
};

export default function CartPage() {
  const router = useRouter();
  const { user, isLoggedIn } = useUser();
  const userId = user?.id ?? null;
  const {
    items: cart,
    isLoading: cartLoading,
    updateItemQuantity,
    removeItem,
    reload,
  } = useCart(userId);

  const [orderType, setOrderType] = useState<OrderType>(OrderType.delivery);
  const [selectedMap, setSelectedMap] = useState<Record<string, boolean>>({});
  const [removeTarget, setRemoveTarget] = useState<CartItem | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);

  const { data: reservationsData } = useGetReservationsQuery(
    userId ? { customerId: userId, page: 1, limit: 50 } : undefined,
    { skip: !userId }
  );
  const { data: ordersData } = useGetMyOrderQuery(
    userId ? { customerId: userId } : undefined,
    { skip: !userId }
  );

  const reservations = useMemo<Reservation[]>(() => {
    if (Array.isArray(reservationsData)) return reservationsData as Reservation[];
    const data = (reservationsData as { data?: Reservation[] } | null)?.data;
    if (Array.isArray(data)) return data;
    const items = (reservationsData as { items?: Reservation[] } | null)?.items;
    if (Array.isArray(items)) return items;
    return [];
  }, [reservationsData]);

  const checkedInReservation = useMemo(
    () => reservations.find((reservation) => isCheckedInReservation(reservation?.status)),
    [reservations]
  );
  const hasCheckedInReservation = Boolean(checkedInReservation);

  useEffect(() => {
    if (hasCheckedInReservation && orderType !== OrderType.dineIn) {
      setOrderType(OrderType.dineIn);
      return;
    }
    if (!hasCheckedInReservation && orderType === OrderType.dineIn) {
      setOrderType(OrderType.delivery);
    }
  }, [hasCheckedInReservation, orderType]);

  useEffect(() => {
    setSelectedMap((prev) => {
      const next: Record<string, boolean> = {};
      cart.forEach((item) => {
        next[item.id] = prev[item.id] ?? true;
      });
      return next;
    });
  }, [cart]);

  useEffect(() => {
    if (!userId) return;
    const refresh = () => {
      void reload();
    };
    const intervalId = window.setInterval(refresh, 15000);
    window.addEventListener("focus", refresh);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        refresh();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [reload, userId]);

  const orders = useMemo<Order[]>(() => {
    if (Array.isArray(ordersData)) return ordersData as Order[];
    const data = (ordersData as { data?: Order[] } | null)?.data;
    if (Array.isArray(data)) return data;
    const items = (ordersData as { items?: Order[] } | null)?.items;
    if (Array.isArray(items)) return items;
    return [];
  }, [ordersData]);

  const activeDineInOrder = useMemo(() => {
    return (
      orders.find((order) => {
        const type = order?.orderType as OrderType;
        if (type !== OrderType.dineIn) return false;
        const status = order?.status as OrderStatus;
        return status !== OrderStatus.completed && status !== OrderStatus.cancelled;
      }) ?? null
    );
  }, [orders]);

  const orderedItems = useMemo<OrderItem[]>(() => {
    const orderWithItems = activeDineInOrder as Order & {
      items?: OrderItem[];
      orderItems?: OrderItem[];
    };
    const items = orderWithItems?.items ?? orderWithItems?.orderItems ?? [];
    return Array.isArray(items) ? items : [];
  }, [activeDineInOrder]);

  const selectedItems = useMemo(
    () => cart.filter((item) => selectedMap[item.id]),
    [cart, selectedMap]
  );

  const selectedCount = selectedItems.length;
  const cartIsEmpty = cart.length === 0;

  const selectedSubtotal = useMemo(
    () => selectedItems.reduce((sum, item) => sum + getCartItemTotal(item), 0),
    [selectedItems]
  );

  const deliveryFee = 0;
  const serviceFee = 0;
  const totalAmount = selectedSubtotal + deliveryFee + serviceFee;

  const toggleSelection = (itemId: string) => {
    setSelectedMap((prev) => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  const handleRemoveItem = (item: CartItem) => {
    setRemoveTarget(item);
  };

  const handleConfirmRemove = async () => {
    if (!removeTarget?.menuItemId) {
      setRemoveTarget(null);
      return;
    }
    try {
      setIsRemoving(true);
      await removeItem(removeTarget.menuItemId);
    } finally {
      setIsRemoving(false);
      setRemoveTarget(null);
    }
  };

  const handleProceed = () => {
    if (!userId) {
      router.push("/sign-in");
      return;
    }

    if (!cartIsEmpty && selectedItems.length === 0) return;

    const selectedIds = selectedItems.map((item) => item.id).join(",");
    const params = new URLSearchParams({
      orderType,
      selected: selectedIds,
      mode: cartIsEmpty ? "payment" : "order",
    });

    router.push(`/payment?${params.toString()}`);
  };

  const handleTabChange = (value: string) => {
    if (value === "grocery") return;
    if (hasCheckedInReservation && value === OrderType.delivery) return;
    setOrderType(value as OrderType);
  };

  const orderTypeLabel =
    orderType === OrderType.dineIn ? "Tại chỗ" : "Giao hàng";

  return (
    <>
      <Tabs value={orderType} onValueChange={handleTabChange} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold">Giỏ hàng</h1>
            <Badge variant="secondary">{cart.length} món</Badge>
          </div>
          <TabsList className="grid w-full max-w-[420px] grid-cols-3">
            <TabsTrigger value={OrderType.delivery} disabled={hasCheckedInReservation}>
              Giao hàng
            </TabsTrigger>
            <TabsTrigger value={OrderType.dineIn} disabled={!hasCheckedInReservation}>
              Tại chỗ
            </TabsTrigger>
            <TabsTrigger value="grocery" disabled>
              Tạp hoá
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value={OrderType.delivery}>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div className="flex flex-col gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Món trong giỏ</CardTitle>
                  <CardDescription>Đã chọn {selectedCount} món</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {cartLoading ? (
                    <div className="space-y-4">
                      {[...Array(3)].map((_, index) => (
                        <div key={`cart-skeleton-${index}`} className="flex gap-4">
                          <Skeleton className="h-6 w-6 rounded-sm" />
                          <Skeleton className="h-20 w-20 rounded-lg" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-1/2" />
                            <Skeleton className="h-4 w-1/3" />
                            <Skeleton className="h-4 w-1/4" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : cart.length === 0 ? (
                    <Empty>
                      <EmptyHeader>
                        <EmptyMedia variant="icon">
                          <ShoppingCart className="h-5 w-5" />
                        </EmptyMedia>
                        <EmptyTitle>Giỏ hàng trống</EmptyTitle>
                        <EmptyDescription>
                          Thêm món ăn vào giỏ hàng để đặt món.
                        </EmptyDescription>
                      </EmptyHeader>
                      <EmptyContent>
                        <Button asChild className="gap-2">
                          <Link href="/customer/menu">
                            <ShoppingBag className="h-4 w-4" />
                            Khám phá thực đơn
                          </Link>
                        </Button>
                      </EmptyContent>
                    </Empty>
                  ) : (
                    cart.map((item, index) => {
                      const itemTotal = getCartItemTotal(item);
                      const canUpdate = Boolean(item.menuItemId);
                      return (
                        <React.Fragment key={item.id}>
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                            <div className="flex items-start gap-4">
                              <Checkbox
                                checked={Boolean(selectedMap[item.id])}
                                onCheckedChange={() => toggleSelection(item.id)}
                                aria-label={`Chọn món ${item.itemName ?? "món ăn"}`}
                              />
                              <div className="relative h-20 w-20 overflow-hidden rounded-lg bg-muted">
                                <Image
                                  src={item.itemImage || "/element/1.png"}
                                  alt={item.itemName ?? "Món ăn"}
                                  fill
                                  className="object-cover"
                                />
                              </div>
                            </div>
                            <div className="flex flex-1 flex-col gap-3">
                              <div className="flex items-start justify-between gap-4">
                                <div className="space-y-1">
                                  <p className="font-medium leading-tight">
                                    {item.itemName ?? "Món ăn"}
                                  </p>
                                  {item.specialInstructions && (
                                    <p className="text-xs text-muted-foreground">
                                      Ghi chú: {item.specialInstructions}
                                    </p>
                                  )}
                                  <p className="text-sm text-muted-foreground">
                                    {formatMoney(item.unitPrice)}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="text-base font-semibold">
                                    {formatMoney(itemTotal)}
                                  </p>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="mt-1 text-muted-foreground hover:text-destructive"
                                    onClick={() => handleRemoveItem(item)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="outline"
                                  size="icon"
                                  disabled={!canUpdate}
                                  onClick={() => {
                                    if (item.menuItemId) {
                                      updateItemQuantity(item.menuItemId, item.quantity - 1);
                                    }
                                  }}
                                >
                                  <Minus className="h-4 w-4" />
                                </Button>
                                <span className="min-w-[2rem] text-center font-medium">
                                  {item.quantity}
                                </span>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  disabled={!canUpdate}
                                  onClick={() => {
                                    if (item.menuItemId) {
                                      updateItemQuantity(item.menuItemId, item.quantity + 1);
                                    }
                                  }}
                                >
                                  <Plus className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                          {index < cart.length - 1 && <Separator />}
                        </React.Fragment>
                      );
                    })
                  )}
                </CardContent>
                <CardFooter className="flex items-center justify-between border-t">
                  <span className="font-semibold">Tạm tính</span>
                  <span className="text-lg font-semibold">
                    {formatMoney(selectedSubtotal)}
                  </span>
                </CardFooter>
              </Card>

              {orderType === OrderType.dineIn && (
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Món ăn đã đặt</CardTitle>
                      <CardDescription>{orderedItems.length} món</CardDescription>
                    </div>
                    <Badge variant="secondary">Đã gọi</Badge>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {orderedItems.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        Chưa có món đã gọi tại nhà hàng.
                      </p>
                    ) : (
                      orderedItems.map((item, index) => {
                        const quantity = getOrderItemQuantity(item as any);
                        const unitPrice = getOrderItemUnitPrice(item as any);
                        const total = getOrderItemTotal(item as any);
                        return (
                          <React.Fragment key={item.id ?? `ordered-${index}`}>
                            <div className="flex items-start justify-between gap-4">
                              <div className="space-y-1">
                                <p className="font-medium">
                                  {getOrderItemName(item as any)}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  Số lượng: {quantity}
                                </p>
                                {item.specialInstructions && (
                                  <p className="text-xs text-muted-foreground">
                                    Ghi chú: {item.specialInstructions}
                                  </p>
                                )}
                              </div>
                              <div className="text-right">
                                <p className="text-sm text-muted-foreground">
                                  {formatMoney(unitPrice)} x {quantity}
                                </p>
                                <p className="font-semibold">
                                  {formatMoney(total)}
                                </p>
                              </div>
                            </div>
                            {index < orderedItems.length - 1 && <Separator />}
                          </React.Fragment>
                        );
                      })
                    )}
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="flex flex-col gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Thông tin đơn hàng</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span>Hình thức</span>
                    <Badge variant="secondary">{orderTypeLabel}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Nhà hàng</span>
                    <span className="font-medium">
                      {getReservationRestaurantName(checkedInReservation ?? null)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Bàn ăn</span>
                    <span className="font-medium">
                      {getReservationTableLabel(checkedInReservation ?? null)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Món đã gọi</span>
                    <span className="font-medium">{orderedItems.length}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Khuyến mãi</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button className="w-full gap-2" variant="outline">
                    <Gift className="h-4 w-4" />
                    Chọn hoặc nhập khuyến mãi
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Tóm tắt đơn hàng</CardTitle>
                  {!cartIsEmpty && selectedCount === 0 && (
                    <CardDescription>
                      Vui lòng chọn món trong giỏ hàng để tiếp tục.
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span>Tạm tính</span>
                    <span className="font-medium">
                      {formatMoney(selectedSubtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Phí dịch vụ</span>
                    <span className="font-medium">
                      {formatMoney(serviceFee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Phí giao hàng</span>
                    <span className="font-medium">
                      {formatMoney(deliveryFee)}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between text-base font-semibold">
                    <span>Tổng cộng</span>
                    <span>{formatMoney(totalAmount)}</span>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full"
                    disabled={!isLoggedIn || (!cartIsEmpty && selectedCount === 0)}
                    onClick={handleProceed}
                  >
                    {cartIsEmpty
                      ? "Thanh toán"
                      : orderType === OrderType.dineIn
                        ? "Gọi món"
                        : "Đặt hàng"}
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value={OrderType.dineIn}>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div className="flex flex-col gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Món trong giỏ</CardTitle>
                  <CardDescription>Đã chọn {selectedCount} món</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {cartLoading ? (
                    <div className="space-y-4">
                      {[...Array(2)].map((_, index) => (
                        <div key={`cart-skeleton-dine-${index}`} className="flex gap-4">
                          <Skeleton className="h-6 w-6 rounded-sm" />
                          <Skeleton className="h-20 w-20 rounded-lg" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-1/2" />
                            <Skeleton className="h-4 w-1/3" />
                            <Skeleton className="h-4 w-1/4" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : cart.length === 0 ? (
                    <Empty>
                      <EmptyHeader>
                        <EmptyMedia variant="icon">
                          <ShoppingCart className="h-5 w-5" />
                        </EmptyMedia>
                        <EmptyTitle>Giỏ hàng trống</EmptyTitle>
                        <EmptyDescription>
                          Thêm món ăn vào giỏ hàng để gọi món.
                        </EmptyDescription>
                      </EmptyHeader>
                      <EmptyContent>
                        <Button asChild className="gap-2">
                          <Link href="/customer/menu">
                            <ShoppingBag className="h-4 w-4" />
                            Khám phá thực đơn
                          </Link>
                        </Button>
                      </EmptyContent>
                    </Empty>
                  ) : (
                    cart.map((item, index) => {
                      const itemTotal = getCartItemTotal(item);
                      const canUpdate = Boolean(item.menuItemId);
                      return (
                        <React.Fragment key={item.id}>
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                            <div className="flex items-start gap-4">
                              <Checkbox
                                checked={Boolean(selectedMap[item.id])}
                                onCheckedChange={() => toggleSelection(item.id)}
                                aria-label={`Chọn món ${item.itemName ?? "món ăn"}`}
                              />
                              <div className="relative h-20 w-20 overflow-hidden rounded-lg bg-muted">
                                <Image
                                  src={item.itemImage || "/element/1.png"}
                                  alt={item.itemName ?? "Món ăn"}
                                  fill
                                  className="object-cover"
                                />
                              </div>
                            </div>
                            <div className="flex flex-1 flex-col gap-3">
                              <div className="flex items-start justify-between gap-4">
                                <div className="space-y-1">
                                  <p className="font-medium leading-tight">
                                    {item.itemName ?? "Món ăn"}
                                  </p>
                                  {item.specialInstructions && (
                                    <p className="text-xs text-muted-foreground">
                                      Ghi chú: {item.specialInstructions}
                                    </p>
                                  )}
                                  <p className="text-sm text-muted-foreground">
                                    {formatMoney(item.unitPrice)}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="text-base font-semibold">
                                    {formatMoney(itemTotal)}
                                  </p>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="mt-1 text-muted-foreground hover:text-destructive"
                                    onClick={() => handleRemoveItem(item)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="outline"
                                  size="icon"
                                  disabled={!canUpdate}
                                  onClick={() => {
                                    if (item.menuItemId) {
                                      updateItemQuantity(item.menuItemId, item.quantity - 1);
                                    }
                                  }}
                                >
                                  <Minus className="h-4 w-4" />
                                </Button>
                                <span className="min-w-[2rem] text-center font-medium">
                                  {item.quantity}
                                </span>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  disabled={!canUpdate}
                                  onClick={() => {
                                    if (item.menuItemId) {
                                      updateItemQuantity(item.menuItemId, item.quantity + 1);
                                    }
                                  }}
                                >
                                  <Plus className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                          {index < cart.length - 1 && <Separator />}
                        </React.Fragment>
                      );
                    })
                  )}
                </CardContent>
                <CardFooter className="flex items-center justify-between border-t">
                  <span className="font-semibold">Tạm tính</span>
                  <span className="text-lg font-semibold">
                    {formatMoney(selectedSubtotal)}
                  </span>
                </CardFooter>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Món ăn đã đặt</CardTitle>
                    <CardDescription>{orderedItems.length} món</CardDescription>
                  </div>
                  <Badge variant="secondary">Đã gọi</Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                  {orderedItems.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Chưa có món đã gọi tại nhà hàng.
                    </p>
                  ) : (
                    orderedItems.map((item, index) => {
                      const quantity = getOrderItemQuantity(item as any);
                      const unitPrice = getOrderItemUnitPrice(item as any);
                      const total = getOrderItemTotal(item as any);
                      return (
                        <React.Fragment key={item.id ?? `ordered-${index}`}>
                          <div className="flex items-start justify-between gap-4">
                            <div className="space-y-1">
                              <p className="font-medium">
                                {getOrderItemName(item as any)}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                Số lượng: {quantity}
                              </p>
                              {item.specialInstructions && (
                                <p className="text-xs text-muted-foreground">
                                  Ghi chú: {item.specialInstructions}
                                </p>
                              )}
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-muted-foreground">
                                {formatMoney(unitPrice)} x {quantity}
                              </p>
                              <p className="font-semibold">
                                {formatMoney(total)}
                              </p>
                            </div>
                          </div>
                          {index < orderedItems.length - 1 && <Separator />}
                        </React.Fragment>
                      );
                    })
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="flex flex-col gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Thông tin đơn hàng</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span>Hình thức</span>
                    <Badge variant="secondary">{orderTypeLabel}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Nhà hàng</span>
                    <span className="font-medium">
                      {getReservationRestaurantName(checkedInReservation ?? null)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Bàn ăn</span>
                    <span className="font-medium">
                      {getReservationTableLabel(checkedInReservation ?? null)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Món đã gọi</span>
                    <span className="font-medium">{orderedItems.length}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Khuyến mãi</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button className="w-full gap-2" variant="outline">
                    <Gift className="h-4 w-4" />
                    Chọn hoặc nhập khuyến mãi
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Tóm tắt đơn hàng</CardTitle>
                  {!cartIsEmpty && selectedCount === 0 && (
                    <CardDescription>
                      Vui lòng chọn món trong giỏ hàng để tiếp tục.
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span>Tạm tính</span>
                    <span className="font-medium">
                      {formatMoney(selectedSubtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Phí dịch vụ</span>
                    <span className="font-medium">
                      {formatMoney(serviceFee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Phí giao hàng</span>
                    <span className="font-medium">
                      {formatMoney(deliveryFee)}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between text-base font-semibold">
                    <span>Tổng cộng</span>
                    <span>{formatMoney(totalAmount)}</span>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full"
                    disabled={!isLoggedIn || (!cartIsEmpty && selectedCount === 0)}
                    onClick={handleProceed}
                  >
                    {cartIsEmpty
                      ? "Thanh toán"
                      : orderType === OrderType.dineIn
                        ? "Gọi món"
                        : "Đặt hàng"}
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="grocery">
          <Card className="border-dashed">
            <CardContent className="py-12">
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <ShoppingBag className="h-5 w-5" />
                  </EmptyMedia>
                  <EmptyTitle>Chưa phát triển</EmptyTitle>
                  <EmptyDescription>
                    Tính năng tạp hoá sẽ có trong phiên bản tiếp theo.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <AlertDialog
        open={Boolean(removeTarget)}
        onOpenChange={(open) => {
          if (!open) setRemoveTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa món</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc muốn xóa món này khỏi giỏ hàng?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isRemoving}>Hủy</AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button
                variant="destructive"
                onClick={handleConfirmRemove}
                disabled={isRemoving}
              >
                Xóa
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
