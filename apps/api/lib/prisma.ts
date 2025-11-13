import { PrismaClient } from '@/prisma/generated/client';

declare global {
  var prisma: PrismaClient | undefined;
}

// Prisma Client singleton pattern for serverless environments
// In serverless (Vercel), each function invocation may reuse the same container,
// so we use global to prevent multiple Prisma Client instances
let prisma: PrismaClient;

if (process.env.NODE_ENV === 'production') {
  // Production: create a single instance
  prisma = global.prisma ?? new PrismaClient({
    log: ['error'],
  });
  if (!global.prisma) {
    global.prisma = prisma;
  }
} else {
  // Development: create a new instance each time (helps with hot reloading)
  prisma = global.prisma ?? new PrismaClient({
    log: process.env.EXPRESS_NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });
  if (!global.prisma) {
    global.prisma = prisma;
  }
}

export default prisma;

// import { PrismaClient } from '@/prisma/generated/client';
//
// declare global {
//   var prisma: PrismaClient | undefined;
// }
//
// // export const prisma =
// //   global.prisma ?? new PrismaClient({
// //     log: process.env.EXPRESS_NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
// //   });
// //
// // if (process.env.EXPRESS_NODE_ENV !== "production") global.prisma = prisma;
//
// let prisma: PrismaClient;
// if (!global.prisma) {
//   global.prisma = new PrismaClient();
// }
// prisma = global.prisma;
//
// export default prisma;
