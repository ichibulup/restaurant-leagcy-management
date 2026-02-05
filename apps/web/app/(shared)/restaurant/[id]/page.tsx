"use client";

import { useGetRestaurantByIdQuery } from "@/state/api";
import { useParams, useRouter } from "next/navigation"

export default function RestaurantPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const { data: restaurant } = useGetRestaurantByIdQuery(id);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">{restaurant?.name || "Nhà hàng"}</h1>
      <img
        src={restaurant?.logoUrl || "/logo/logo.png"}
        alt={restaurant?.name || "Nhà hàng"}
        className="w-full h-64 object-cover rounded-md mb-4"
      />
      <p className="text-gray-700">{restaurant?.description || "Không có mô tả."}</p>
      Restaurant Page: {id}
    </div>
  )
}