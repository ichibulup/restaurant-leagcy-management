"use client"

import React, { useEffect, useMemo, useRef, useState } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/element/pill-tabs";
import { Badge } from "@/components/element/badge";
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
} from "@/components/element/confirm-dialog";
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
import {
  formatCurrency,
  getCartItemTotal,
  getOrderItemName,
  getOrderItemQuantity,
  getOrderItemTotal,
  getOrderItemUnitPrice,
  getReservationRestaurantName,
  getReservationTableLabel,
  isCheckedInReservation,
} from "@/lib/utils/formatters";
import {
  Gift,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";
import { CartItem as CartItemRow } from "@/components/element/cart";
import { Label } from "@/components/ui/label";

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
  const reloadRef = useRef(reload);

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
    reloadRef.current = reload;
  }, [reload]);

  useEffect(() => {
    if (!userId) return;
    const refresh = () => {
      void reloadRef.current({ silent: true });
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
  }, [userId]);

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
  const allSelected = cart.length > 0 && selectedCount === cart.length;
  const someSelected = selectedCount > 0 && selectedCount < cart.length;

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

  const toggleSelectAll = (checked: boolean) => {
    setSelectedMap(() => {
      const next: Record<string, boolean> = {};
      cart.forEach((item) => {
        next[item.id] = checked;
      });
      return next;
    });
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
    orderType === OrderType.dineIn
      ? "Tại chỗ"
      : orderType === OrderType.takeaway
        ? "Mang đi"
        : "Giao hàng";

  const orderTimeLabel =
    orderType === OrderType.delivery
      ? "Ngay bây giờ (15-20 phút)"
      : orderType === OrderType.dineIn
        ? "Tại bàn (10-15 phút)"
        : "Đến lấy (10-20 phút)";

  return (
    <>
      <Tabs value={orderType} onValueChange={handleTabChange} className="grid gap-6 grid-cols-3">
        <div className="col-span-2">
          <TabsContent value={OrderType.delivery}>
            <div className="flex flex-col gap-6">
              {/* <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <CardTitle>Món trong giỏ</CardTitle>
                      <CardDescription>Đã chọn {selectedCount} món</CardDescription>
                    </div>
                    <label className="flex items-center gap-2 text-sm font-medium">
                      <Checkbox
                        checked={allSelected ? true : someSelected ? "indeterminate" : false}
                        onCheckedChange={(value) => {
                          toggleSelectAll(Boolean(value));
                        }}
                      />
                      Chọn tất cả
                    </label>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">

                </CardContent>
                <CardFooter className="flex items-center justify-between border-t">
                  <span className="font-semibold">Tạm tính</span>
                  <span className="text-lg font-semibold">
                    {formatCurrency({ value: selectedSubtotal })}
                  </span>
                </CardFooter>
              </Card> */}

              <Card className="flex flex-row justify-between items-center p-6">
                <Label className="flex items-center gap-2 font-medium">
                  <Checkbox
                    className="w-4.5 h-4.5 self-center"
                    checked={allSelected ? true : someSelected ? "indeterminate" : false}
                    onCheckedChange={(value) => {
                      toggleSelectAll(Boolean(value));
                    }}
                  />
                  Chọn tất cả ({cart.length} món)
                </Label>
                <Label className="text-muted-foreground text-sm">Đã chọn {selectedCount} món</Label>
              </Card>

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
                    <Card key={item.id} className="p-6">
                      <CartItemRow
                        variant="full"
                        className="items-start gap-4 rounded-xl"
                        name={item.itemName ?? "Món ăn"}
                        imageUrl={item.itemImage || "/element/1.png"}
                        quantity={item.quantity}
                        meta={formatCurrency({ value: item.unitPrice })}
                        note={item.specialInstructions}
                        total={formatCurrency({ value: itemTotal })}
                        checked={Boolean(selectedMap[item.id])}
                        ariaLabel={`Chọn món ${item.itemName ?? "món ăn"}`}
                        onToggle={() => toggleSelection(item.id)}
                        onRemove={() => handleRemoveItem(item)}
                        onDecrease={
                          canUpdate
                            ? () => updateItemQuantity(item.menuItemId!, item.quantity - 1)
                            : undefined
                        }
                        onIncrease={
                          canUpdate
                            ? () => updateItemQuantity(item.menuItemId!, item.quantity + 1)
                            : undefined
                        }
                      />
                    </Card>
                    // {index < cart.length - 1 && <Separator />}
                  );
                })
              )}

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
                                  {formatCurrency({ value: unitPrice })} x {quantity}
                                </p>
                                <p className="font-semibold">
                                  {formatCurrency({ value: total })}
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
          </TabsContent>

          <TabsContent value={OrderType.dineIn}>
            <div className="flex flex-col gap-6">
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <CardTitle>Món trong giỏ</CardTitle>
                      <CardDescription>Đã chọn {selectedCount} món</CardDescription>
                    </div>
                    <label className="flex items-center gap-2 text-sm font-medium">
                      <Checkbox
                        checked={allSelected ? true : someSelected ? "indeterminate" : false}
                        onCheckedChange={(value) => {
                          toggleSelectAll(Boolean(value));
                        }}
                      />
                      Chọn tất cả
                    </label>
                  </div>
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
                    cart.map((item: any, index) => {
                      const itemTotal = getCartItemTotal(item);
                      const canUpdate = Boolean(item.menuItemId);
                      return (
                        <CartItemRow
                          key={item.id}
                          variant="full"
                          className="items-start gap-4 rounded-xl border border-border p-4"
                          name={item.itemName ?? "Món ăn"}
                          imageUrl={item.itemImage || "/element/1.png"}
                          quantity={item.quantity}
                          meta={formatCurrency({ value: item.unitPrice })}
                          note={item.specialInstructions}
                          total={formatCurrency({ value: itemTotal })}
                          checked={Boolean(selectedMap[item.id])}
                          ariaLabel={`Chọn món ${item.itemName ?? "món ăn"}`}
                          onToggle={() => toggleSelection(item.id)}
                          onRemove={() => handleRemoveItem(item)}
                          onDecrease={
                            canUpdate
                              ? () => updateItemQuantity(item.menuItemId!, item.quantity - 1)
                              : undefined
                          }
                          onIncrease={
                            canUpdate
                              ? () => updateItemQuantity(item.menuItemId!, item.quantity + 1)
                              : undefined
                          }
                        />
                        // {/* {index < cart.length - 1 && <Separator />} */}
                      );
                    })
                  )}
                </CardContent>
                <CardFooter className="flex items-center justify-between border-t">
                  <span className="font-semibold">Tạm tính</span>
                  <span className="text-lg font-semibold">
                    {formatCurrency({ value: selectedSubtotal })}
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
                                {formatCurrency({ value: unitPrice })} x {quantity}
                              </p>
                              <p className="font-semibold">
                                {formatCurrency({ value: total })}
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
        </div>

        <div className="flex flex-col col-span-1 gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <TabsList className="grid w-full grid-cols-3">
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
                {orderType === OrderType.delivery && (
                  <div className="flex items-start justify-between gap-4">
                    <span>Địa chỉ giao</span>
                    <div className="text-right">
                      <span className="block max-w-[200px] truncate font-medium">
                        123 Đường Lê Lợi, Quận 1, TP. HCM
                      </span>
                      <button className="text-xs font-semibold text-primary hover:underline" type="button">
                        Thay đổi
                      </button>
                    </div>
                  </div>
                )}
                {orderType === OrderType.dineIn && (
                  <div className="flex items-center justify-between">
                    <span>Bàn ăn</span>
                    <span className="font-medium">
                      {getReservationTableLabel(checkedInReservation ?? null)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span>Thời gian nhận</span>
                  <span className="font-medium">{orderTimeLabel}</span>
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
              <CardContent className="space-y-3">
                <div className="relative">
                  <Gift className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" />
                  <input
                    className="h-12 w-full rounded-xl border border-transparent bg-slate-100 px-11 text-sm text-slate-600 outline-none transition focus:border-primary/40 focus:ring-2 focus:ring-primary/10 dark:bg-slate-800 dark:text-slate-200"
                    placeholder="Nhập mã giảm giá..."
                    type="text"
                  />
                  <button
                    className="absolute right-2 top-1/2 h-9 -translate-y-1/2 rounded-lg bg-primary px-4 text-xs font-bold text-white transition hover:brightness-110"
                    type="button"
                  >
                    Áp dụng
                  </button>
                </div>
                <Button
                  className="w-full gap-2 border border-dashed border-primary/40 bg-transparent text-primary hover:bg-primary/10"
                  variant="outline"
                >
                  Chọn từ kho ưu đãi của bạn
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
                    {formatCurrency({ value: selectedSubtotal })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Phí dịch vụ</span>
                  <span className="font-medium">
                    {formatCurrency({ value: serviceFee })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Phí giao hàng</span>
                  <span className="font-medium">
                    {formatCurrency({ value: deliveryFee })}
                  </span>
                </div>
                <Separator />
                <div className="flex items-center justify-between text-base font-semibold">
                  <span>Tổng cộng</span>
                  <span>{formatCurrency({ value: totalAmount })}</span>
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
