"use client";

import Link from "next/link";
import { ArrowLeft, Mail, MapPin, Phone, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { RestaurantStatus } from "@/lib/interfaces";
import { getRestaurantStatusLabel } from "@/lib/utils/renderers";
import { useGetRestaurantByIdQuery } from "@/state/api";
import { useParams } from "next/navigation";

export default function RestaurantPage() {
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : (params.id as string);

  const { data: restaurant, isLoading } = useGetRestaurantByIdQuery(id);

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-9 w-44" />
        <Skeleton className="h-64 w-full rounded-xl" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Skeleton className="h-40 w-full rounded-xl lg:col-span-2" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <Button variant="outline" asChild>
        <Link href="/restaurant">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Quay lại danh sách
        </Link>
      </Button>

      <div className="overflow-hidden rounded-xl border bg-card">
        <img
          src={restaurant?.coverUrl || restaurant?.logoUrl || "/logo/logo.png"}
          alt={restaurant?.name || "Nhà hàng"}
          className="h-64 w-full object-cover"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle className="text-2xl">{restaurant?.name || "Nhà hàng"}</CardTitle>
              <Badge>
                {restaurant?.status
                  ? getRestaurantStatusLabel(restaurant.status as RestaurantStatus, "Chưa có trạng thái")
                  : "Chưa có trạng thái"}
              </Badge>
            </div>
            <CardDescription>
              {restaurant?.description || "Nhà hàng hiện chưa cập nhật mô tả chi tiết."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{restaurant?.address || "Chưa cập nhật địa chỉ"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0" />
              <span>{restaurant?.phoneNumber || "Chưa cập nhật số điện thoại"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0" />
              <span>{restaurant?.email || "Chưa cập nhật email"}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Thao tác nhanh</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full" asChild>
              <Link href="/booking">
                <Store className="mr-2 h-4 w-4" />
                Đặt bàn ngay
              </Link>
            </Button>
            <Button variant="outline" className="w-full" asChild>
              <Link href="/menu">Xem thực đơn</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}