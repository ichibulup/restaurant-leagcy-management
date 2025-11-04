// import { PrismaClient } from '@/prisma/generated';
import { PrismaClient } from '@prisma/client';

declare global {
  var prisma: PrismaClient | undefined;
}

// export const prisma =
//   global.prisma ?? new PrismaClient({
//     log: process.env.EXPRESS_NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
//   });
//
// if (process.env.EXPRESS_NODE_ENV !== "production") global.prisma = prisma;

let prisma: PrismaClient;
if (!global.prisma) {
  global.prisma = new PrismaClient();
}
prisma = global.prisma;

export default prisma;
