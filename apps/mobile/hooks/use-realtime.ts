import { useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useAppDispatch } from "@/state/redux";
import { api } from "@/state/api";

const ALL_TAGS = [
  "Auth",
  "User",
  "Address",
  "Restaurant",
  "Order",
  "Cart",
  "Menu",
  "Category",
  "Recipe",
  "Inventory",
  "Table",
  "Reservation",
  "Promotion",
  "Voucher",
  "Analytics",
  "Delivery",
  "Feedback",
  "Finance",
  "Marketplace",
  "Notification",
  "Organization",
  "Supply",
  "Wallet",
  "DeliveryLocation",
  "Conversation",
  "Message",
] as const;

const TABLE_TAGS: Record<string, string[]> = {
  user: ["User", "Auth"],
  organization: ["Organization"],
  organizationmembership: ["Organization"],
  restaurant: ["Restaurant"],
  category: ["Category"],
  menu: ["Menu"],
  recipe: ["Recipe"],
  table: ["Table"],
  reservation: ["Reservation"],
  order: ["Order"],
  orderitem: ["Order"],
  voucher: ["Voucher"],
  voucherusage: ["Voucher"],
  promotion: ["Promotion"],
  delivery: ["Delivery", "DeliveryLocation"],
  deliverylocation: ["Delivery", "DeliveryLocation"],
  review: ["Feedback"],
  notification: ["Notification"],
  cart: ["Cart"],
  cartitem: ["Cart"],
  wallet: ["Wallet"],
  conversation: ["Conversation"],
  message: ["Message", "Conversation"],
  payment: ["Finance"],
  refund: ["Finance"],
  revenuereport: ["Analytics"],
  kpimetric: ["Analytics"],
  analyticseventlog: ["Analytics"],
  warehouse: ["Inventory", "Supply"],
  inventory_item: ["Inventory", "Supply"],
  inventorytransaction: ["Inventory", "Supply"],
  inventorybalance: ["Inventory", "Supply"],
  supplier: ["Supply"],
  supplieritem: ["Supply"],
  purchaseorder: ["Supply"],
  purchaseorderitem: ["Supply"],
  warehousereceipt: ["Supply", "Inventory"],
  warehouseissue: ["Supply", "Inventory"],
  warehousetransfer: ["Supply", "Inventory"],
};

export function useRealtime() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const channel = supabase.channel("sync:db");

    channel.on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
      },
      (payload: any) => {
        const table = String(payload?.table ?? "").toLowerCase();
        const tags = TABLE_TAGS[table] ?? [...ALL_TAGS];
        dispatch(api.util.invalidateTags(tags as any));
      }
    );

    channel.subscribe((status) => {
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        console.error(`[Realtime] Channel db status: ${status}`);
      }
    });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [dispatch]);
}
