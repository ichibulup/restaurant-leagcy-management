import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from "path";
import dotenv from 'dotenv';
import bodyParser from 'body-parser';
import cookieParser from "cookie-parser";
import session from "express-session";
import pc from 'picocolors'
import fs from 'fs';
import http, { createServer } from "http";
import prisma from "@/lib/prisma";
// import { prisma } from "@/utils/prisma";

/* ROUTE IMPORTS */
import authRoutes from "@/routes/auth";
// import authAdvancedRoutes from "@/routes/auth-advanced";
// import mfaRoutes from "@/routes/mfa";
// import adminRoutes from "@/routes/admin";
import userRoutes from "@/routes/user";
import notificationRoutes from "@/routes/notification";
import organizationRoutes from "@/routes/organization";
import restaurantRoutes from "@/routes/restaurant";
import inventoryRoutes from "@/routes/inventory";
import supplyRoutes from "@/routes/supply";
import categoryRoutes from "@/routes/category";
import menuRoutes from "@/routes/menu";
import marketplaceRoutes from "@/routes/marketplace";
import deliveryRoutes from "@/routes/delivery";
import orderRoutes from "@/routes/order";
import financeRoutes from "@/routes/finance";
import walletRoutes from "@/routes/wallet";
import promotionRoutes from "@/routes/promotion";
import feedbackRoutes from "@/routes/feedback";
import analyticsRoutes from "@/routes/analytics";

// ================================
// 🌐 EXPRESS SERVER CONFIGURATION
// ================================

/* CONFIGURATIONS */
dotenv.config({
  path: ".env.local",
  override: true,
  debug: false,
  quiet: true
  // processEnv: {},
});
// const isServerlessEnv = process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME;
// if (!isServerlessEnv) {
//   dotenv.config({
//     path: ".env.local",
//     override: true,
//     debug: false,
//     quiet: true
//   });
// }
// dotenv.config({ path: ".env.local" });
// const originalLog = console.log;
// console.log = () => {};
// dotenv.config();
// console.log = originalLog;

const app = express();

// app.use(express.json({
//   limit: '50mb'
// }));
app.use(express.urlencoded({
  extended: true,
  limit: '50mb'
}));

app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({
  policy: "cross-origin"
}));
// Custom morgan format
morgan.token("response-time-ms", (req: Request, res: Response) => {
  const time = (morgan as any)['response-time'](req, res);
  if (!time) return "-";

  const num = parseFloat(time);
  return num >= 2000 ? `${(num / 1000).toFixed(1)}s` : `${Math.round(num)}ms`;
});
morgan.token("status-color", (req: Request, res: Response) => {
  const s = res.statusCode;
  return s >= 500
    ? pc.red(s)
    : s >= 400
      ? pc.yellow(s)
      : s >= 300
        ? pc.cyan(s)
        : pc.green(s);
});
app.use(morgan(` :method :url :status-color in :response-time-ms ${pc.dim(`(HTTP/:http-version, date: [:date[clf]], content-length: :res[content-length])`)}`)); // , process: :response-time-ms, :user-agent, :remote-addr, :remote-user, HTTP/:http-version, :referrer
// app.use(morgan('common'));
// app.use((req: Request, res: Response, next: NextFunction) => {
//   const startTime = Date.now();

//   res.on('finish', () => {
//     const duration = Date.now() - startTime;
//     const method = req.method;
//     const url = req.url;
//     const status = res.statusCode;
//     const durationMs = `${duration}ms`;

//     console.log(`${method} ${url} ${status} in ${durationMs}`);
//   });

//   next();
// });
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({
  extended: false
}));
app.use(cookieParser());
app.use(session({
  secret: process.env.EXPRESS_JWT_SECRET!,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.EXPRESS_ENV === 'production', // true nếu dùng HTTPS
    httpOnly: true, // Ngăn JS phía client truy cập
    maxAge: 1000 * 60 * 60 * 24,
    sameSite: 'lax',
    // expires: new Date(Date.now() + 1000 * 60 * 60 * 24), // Thời gian hết hạn cookie
    // domain: process.env.EXPRESS_CLIENT_URL!, // Tùy chọn: tên miền cookie
    // secure: true, // Chỉ gửi cookie qua HTTPS
    // sameSite: 'Lax' // Hoặc 'Strict'. 'None' cần secure: true
    // path: '/', // Phạm vi cookie (thường là gốc)
  }
}));
// Configure CORS
// app.use(cors());
app.use(cors({
  origin: [
    process.env.EXPRESS_PUBLIC_CLIENT_URL!,
    process.env.EXPRESS_PUBLIC_MOBILE_URL!,
  ],
  // origin: "*",
  credentials: true,
}));

const server = http.createServer(app);
// const io = initializeRealtimeChat(server);

/* STATIC FILES */
/* UPLOAD MULTER CONFIG */

const directory = path.resolve(__dirname, "..", "public");
if (!fs.existsSync(directory)) fs.mkdirSync(directory, { recursive: true });
app.use("@/public", express.static(directory));

// const storage = multer.diskStorage({
//   destination: (
//     req,
//     file,
//     cb
//   ): void => {
//     cb(null, "assets");
//   },
//   filename: (
//     req,
//     file,
//     cb
//   ): void => {
//     // cb(null, req.body.name);
//     cb(null, file.originalname);
//   },
// });

// const upload = multer({ storage: storage });

/* ROUTES */
// ================================
// 📡 GRAPHQL ENDPOINT SETUP
// ================================
// ROUTES
// ================================
// app.use('/graphql', createGraphQLMiddleware());

// ================================
// 🛣️ REST API ROUTES (Updated with Supabase Auth)
// ================================
// app.use("/auth", authRoutes);
// app.use("/auth", authAdvancedRoutes);
// app.use("/mfa", mfaRoutes);
// app.use("/admin", adminRoutes);

app.use("/auth", authRoutes); // Keep for backwards compatibility
// app.use("/payment", paymentRoutes); // Payment hooks từ providers
// app.use('/reservation', reservationRoutes); // Public table viewing
// app.use('/upload', uploadRoutes); // File uploads

// Protected routes (require Clerk authentication)
// app.use("/product", productRoutes);
// app.use("/task", taskRoutes);
// app.use('/chat', chatRoutes);
// app.use('/rls', rlsTestRoutes); // RLS testing routes (simple)
// app.use("/purchase", purchaseRoutes)
// app.use("/graphql", graphqlRoutes);
// app.use("/graphql", createGraphQLMiddleware);

app.use("/user", userRoutes)
app.use("/notification", notificationRoutes)
app.use("/organization", organizationRoutes)
app.use("/restaurant", restaurantRoutes)
app.use("/inventory", inventoryRoutes)
app.use("/supply", supplyRoutes)
app.use("/category", categoryRoutes)
app.use("/menu", menuRoutes)
app.use("/marketplace", marketplaceRoutes)
app.use("/delivery", deliveryRoutes)
app.use("/order", orderRoutes)
app.use("/finance", financeRoutes)
app.use("/wallet", walletRoutes)
app.use("/promotion", promotionRoutes)
app.use("/feedback", feedbackRoutes)
app.use("/analytics", analyticsRoutes)

app.get('/', (
  req: Request,
  res: Response
) => {
  res.send('Professor Synapse API is running');
});

// ================================
// 🚀 INITIALIZE REALTIME SERVER
// ================================

const httpServer = http.createServer(app);

// ================================
// 🚀 START SERVER WITH SOCKET.IO & GRAPHQL
// ================================

// Check if we're running in a serverless environment (Vercel, AWS Lambda, etc.)
const isServerless = process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.FUNCTION_TARGET;

const port = process.env.EXPRESS_PORT || 8080;

const startServer = async () => {
  const startTime = Date.now();

  try {
    // Test database connection (skip for demo)
    // Test database connection (Prisma connects lazily, but we can verify it works)
    // In serverless, Prisma connects on first query automatically
    await prisma.$connect().catch(() => {
      // Connection will be established on first query if it fails here
      // This is fine for serverless environments
    });
    // console.log('✅ Database connection skipped for demo');

    // Start HTTP server with Socket.IO
    httpServer.listen(port, () => {
      const readyTime = Date.now() - startTime;
      const formattedTime = readyTime < 1000 ? `${readyTime}ms` : `${(readyTime / 1000).toFixed(2)}s`;

      // console.log('🚀=====================================🚀');
      // console.log(`🌟 Waddles Restaurant API v1.0.0`);

      // console.log()
      // console.log(`   ▲ Express.js 5.1.0 (Nodemon)`)
      // console.log(`   - Local:        http://localhost:${port}`);
      // console.log(`   - Network:      http://192.168.1.1:${port}`);
      // console.log(`   - Environments: .env.local`)
      // console.log()
      // console.log(` ✓ Starting...`)
      // console.log(` ✓ Ready in 0ms`)
      console.log(` ${pc.green(`✓`)} Ready in ${formattedTime}`)

      // console.log(`📡 GraphQL endpoint: http://localhost:${port}/graphql`);
      // console.log(`💬 Socket.IO Chat: ws://localhost:${port}`);
      // console.log(`🔧 Environment: ${process.env.EXPRESS_ENV || 'development'}`);
      // console.log(`📚 GraphQL Playground: ${process.env.EXPRESS_ENV !== 'production' ? 'Enabled' : 'Disabled'}`);
      // console.log('🚀=====================================🚀');
    });

  } catch (error) {
    // console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown handlers (only register in non-serverless environments)
if (!isServerless) {
  process.on('SIGINT', async () => {
    // console.log('\n🛑 SIGINT signal received: closing HTTP server');
    try {
      await prisma.$disconnect();
      // console.log('✅ Database disconnection skipped for demo');
    } catch (error) {
      // console.error('❌ Error disconnecting database:', error);
    }
    // Remove nodemon started flag file
    // const startedFile = path.resolve(__dirname, '..', '.express', '.started');
    // if (fs.existsSync(startedFile)) {
    //   fs.unlinkSync(startedFile);
    // }
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    // console.log('\n🛑 SIGTERM signal received: closing HTTP server');
    try {
      await prisma.$disconnect();
      // console.log('✅ Database disconnection skipped for demo');
    } catch (error) {
      // console.error('❌ Error disconnecting database:', error);
    }
    // Remove nodemon started flag file
    // const startedFile = path.resolve(__dirname, '..', '.express', '.started');
    // if (fs.existsSync(startedFile)) {
    //   fs.unlinkSync(startedFile);
    // }
    process.exit(0);
  });

  // Only start the server if not in serverless environment
  startServer();
}

// const PORT = process.env.EXPRESS_PORT || 8080;
// app.listen(PORT, () => {
//   console.log(`Server is running on port ${PORT}`);
// });

export default app;
