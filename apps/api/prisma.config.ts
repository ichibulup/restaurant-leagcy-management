// import "dotenv/config"; // Đã được config ở app/index.ts
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "./prisma/schema.prisma",
  migrations: {
    path: "./prisma/migrations",
  },
  engine: "classic",
  datasource: {
    url: env("EXPRESS_PRIVATE_SUPABASE_URL"),
    directUrl: env("EXPRESS_PRIVATE_SUPABASE_DIRECT_URL"),
  },
});
