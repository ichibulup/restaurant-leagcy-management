"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { TextBanner } from "@/components/layout/banner";
import { useGetAllRestaurantsQuery } from "@/state/api";

export default function RestaurantPage() {
  const router = useRouter();
  const { data: restaurantData, isLoading: isRestaurantsLoading } = useGetAllRestaurantsQuery(undefined);
  console.log("Restaurant Data:", restaurantData);

  return (
    <>
      <TextBanner
        title={"Nhà hàng"}
        description={"Chọn nhà hàng để đặt bàn trước để đảm bảo có chỗ ngồi tốt nhất"}
      />
      {restaurantData && !isRestaurantsLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
          {restaurantData.map((restaurant: any) => (
            <div
              key={restaurant.id}
              className="border rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => router.push(`/restaurant/${restaurant.id}`)}
            >
              <img
                src={restaurant.logoUrl || "/logo/logo.png"}
                alt={restaurant.name || "Nhà hàng"}
                className="w-full h-48 object-cover rounded-md mb-4"
              />
              <h2 className="text-xl font-semibold mb-2">{restaurant.name || "Nhà hàng"}</h2>
            </div>
          ))}
        </div>
      ) : (
        <p>Loading...</p>
      )}
    </>
  )
}
