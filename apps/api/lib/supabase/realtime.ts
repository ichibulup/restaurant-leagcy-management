import { createClient } from "@supabase/supabase-js";
import type { Server as SocketIOServer } from "socket.io";
import { models } from "@/constants/constants"

export async function createRealtime(
  io: SocketIOServer,
  // tables: string[]
) {
  const supabase = createClient(
    process.env.EXPRESS_PUBLIC_SUPABASE_URL!,
    process.env.EXPRESS_PUBLIC_SUPABASE_ANON_KEY!,
  )

  // const { data: tables, error } = await createClient()
  //   .from("information_schema.tables")
  //   .select("table_name")
  //   .eq("table_schema", "public");
  //
  // if (error) {
  //   console.error(" Failed to load tables:", error);
  //   return;
  // }
  //
  // console.log("📦 Realtime enabled tables:", tables.map((t: any) => t.tablename));
  //
  // // 2️⃣ Subscribe to all tables
  // tables.forEach(({ table_name }) => {
  //   createClient()
  //     .channel(`${table_name}-realtime`)
  //     .on(
  //       "postgres_changes",
  //       { event: "*", schema: "public", table: table_name },
  //       (payload) => {
  //         console.log(`🔁 Change in ${table_name}:`, payload);
  //
  //         io.emit("supabase", {
  //           table: table_name,
  //           data: payload,
  //         });
  //       }
  //     )
  //     .subscribe();
  // });

  models.forEach((table) => {
    supabase
      .channel(`${table}-realtime`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table },
        (payload) => {
          console.log(`🔁 Change in ${table}:`, payload);

          // Broadcast to all Socket.IO clients
          io.emit("supabase", {
            table,
            data: payload,
          });
        }
      )
      .subscribe();
  });
}

// models.forEach((table) => {
//   createClient()
//     .channel(`${table}-realtime`)
//     .on(
//       "postgres_changes",
//       { event: "*", schema: "public", table },
//       (payload) => {
//         console.log("🔁 DB Change:", table, payload);
//
//         // Broadcast cho tất cả client WebSocket
//         wss.clients.forEach((client: any) => {
//           if (client.readyState === 1) {
//             client.send(
//               JSON.stringify({
//                 type: "supabase",
//                 table,
//                 data: payload,
//               })
//             );
//           }
//         });
//       }
//     )
//     .subscribe();
// });
