"use client";

import React, { useMemo, useState } from "react";
import { MapPin, Phone, Search } from "lucide-react";
import { appGlobal } from "@/lib/constants";
import { Restaurant } from "@/lib/interfaces";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TextBanner } from "@/components/layout/banner";
import { RestaurantCardItem } from "@/components/element/restaurant-card-item";
import { SidebarProvider } from "@/components/element/sidebar";
import { useGetAllRestaurantsQuery } from "@/state/api";

export default function RestaurantPage() {
  const [searchKeyword, setSearchKeyword] = useState("");
  const { data: restaurantData = [], isLoading: isRestaurantsLoading } = useGetAllRestaurantsQuery(undefined);

  const filteredRestaurants = useMemo(() => {
    return restaurantData.filter((restaurant: Restaurant) => {
      const normalizedKeyword = searchKeyword.trim().toLowerCase();
      const matchesKeyword =
        normalizedKeyword.length === 0 ||
        restaurant.name?.toLowerCase().includes(normalizedKeyword) ||
        restaurant.address?.toLowerCase().includes(normalizedKeyword);

      return matchesKeyword;
    });
  }, [restaurantData, searchKeyword]);

  return (
    <div className="space-y-6">
      <TextBanner
        image="/background/restaurant.png"
        title={"Nhà hàng"}
        description={"Chọn nhà hàng để đặt bàn trước để đảm bảo có chỗ ngồi tốt nhất"}
      />

      <SidebarProvider className="flex w-full">
        <div className="flex-1 grid grid-cols-1 gap-6 lg:grid-cols-5">
          <aside className="lg:col-span-1">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <MapPin className="h-4 w-4" />
                  Địa chỉ nhà hàng
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <p className="font-medium">{appGlobal.name}</p>
                  <p className="text-muted-foreground">{appGlobal.times}</p>
                </div>
                <div className="rounded-lg border bg-muted/30 p-3">
                  <p className="font-medium">{appGlobal.address}</p>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  <span>{appGlobal.phone}</span>
                </div>
              </CardContent>
            </Card>
          </aside>

          <section className="space-y-4 lg:col-span-4">
            <Card className="flex flex-col gap-2 px-6 md:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchKeyword}
                  onChange={(event) => setSearchKeyword(event.target.value)}
                  placeholder="Tìm theo tên hoặc địa chỉ..."
                  className="pl-9"
                />
              </div>
            </Card>

            <div className="flex items-center justify-between rounded-lg border bg-card px-4 py-3">
              <h2 className="text-base font-semibold">Danh sách nhà hàng</h2>
              <span className="text-sm text-muted-foreground">
                {filteredRestaurants.length} kết quả
              </span>
            </div>

            {isRestaurantsLoading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Card key={index} className="p-4">
                    <Skeleton className="h-36 w-full rounded-md" />
                    <Skeleton className="mt-4 h-5 w-3/4" />
                    <Skeleton className="mt-2 h-4 w-full" />
                    <Skeleton className="mt-2 h-4 w-5/6" />
                  </Card>
                ))}
              </div>
            ) : filteredRestaurants.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredRestaurants.map((restaurant: Restaurant) => (
                  <RestaurantCardItem key={restaurant.id} restaurant={restaurant} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-sm text-muted-foreground">
                  Không tìm thấy nhà hàng phù hợp với bộ lọc hiện tại.
                </CardContent>
              </Card>
            )}
          </section>
        </div>
      </SidebarProvider>
    </div>
  )
}
