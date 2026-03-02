import { createClient } from "@supabase/supabase-js";
// import type { Server as SocketIOServer } from "socket.io";
import { models } from "@/lib/constants";
import { Logging } from "@/lib/logging";

export async function createRealtime() {
  const supabase = createClient(
    process.env.EXPRESS_PUBLIC_SUPABASE_URL!,
    process.env.EXPRESS_PRIVATE_SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      },
      realtime: {
        params: {
          eventsPerSecond: 20
        },
      },
      global: {
        headers: {
          'User-Agent': 'Express-Server',
        },
      },
    }
  )

  models.forEach((table) => {
    const channel = supabase
      .channel(`${table}-realtime`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table
        },
        (payload) => {
          if (payload.errors?.length) {
            console.error(Logging(`[Realtime] ${table} subscription error: ${payload.errors}`, 'error', 'red'));
            return;
          }

          console.log(Logging(`[Realtime] Change in ${table}: ${payload}`, "info", "cyan"));

          // Broadcast to all Socket.IO clients
          // io.emit("supabase", {
          //   table,
          //   data: payload,
          // });
        }
      );

    channel.subscribe((status) => {
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        console.error(Logging(`[Realtime] ${table} channel status: ${status}`, 'error', 'red'));
      }
    });
    // channel.subscribe((status, err) => {
    //   console.log(
    //     Logging(
    //       `[Realtime] ${table} status: ${status} ${err ? JSON.stringify(err) : ''}`,
    //       status === 'SUBSCRIBED' ? 'info' : 'error',
    //       status === 'SUBSCRIBED' ? 'green' : 'red'
    //     )
    //   )
    // })
  });
}
