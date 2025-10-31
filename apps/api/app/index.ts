import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from "path";
import dotenv from 'dotenv';
import bodyParser from 'body-parser';
import cookieParser from "cookie-parser";
import session from "express-session";
import fs from 'fs';
import http, { createServer } from "http";
import { prisma } from "@/utils/prisma";

/* ROUTE IMPORTS */
import authRoutes from "@/routes/auth";
// import authAdvancedRoutes from "@/routes/auth-advanced";
// import mfaRoutes from "@/routes/mfa";
// import adminRoutes from "@/routes/admin";

// ================================
// 🌐 EXPRESS SERVER CONFIGURATION
// ================================

/* CONFIGURATIONS */
dotenv.config();
// dotenv.config({ path: ".env.local" });

const app: Express = express();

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
app.use(morgan("common"));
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
app.use("/auth", authRoutes);
// app.use("/auth", authAdvancedRoutes);
// app.use("/mfa", mfaRoutes);
// app.use("/admin", adminRoutes);

// app.use('/clerk', clerkRoutes);
// app.use(clerkAuthMiddleware)

// app.use("/auth", authRoutes); // Keep for backwards compatibility
// app.use("/payment", paymentRoutes); // Payment hooks từ providers
// app.use("/category", categoryRoutes); // Public category access
// app.use('/menu', menuRoutes); // Public menu viewing
// app.use('/recipe', recipeRoutes); // Private recipe viewing
// app.use('/inventory', inventoryRoutes); // Private inventory viewing
// app.use('/table', tableRoutes); // Public table viewing
// app.use('/reservation', reservationRoutes); // Public table viewing
// app.use('/upload', uploadRoutes); // File uploads

// Protected routes (require Clerk authentication)
// app.use("/product", productRoutes);
// app.use("/voucher", voucherRoutes);
// app.use("/task", taskRoutes);
// app.use('/users', userRoutes);
// app.use('/restaurant', restaurantRoutes);
// app.use('/orders', orderRoutes);
// app.use('/chat', chatRoutes);
// app.use('/rls', rlsTestRoutes); // RLS testing routes (simple)
// app.use("/notification", notificationRoutes);
// app.use("/purchase", purchaseRoutes)
// app.use("/graphql", graphqlRoutes);
// app.use("/graphql", createGraphQLMiddleware);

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

const port = process.env.EXPRESS_PORT || 8080;

const startServer = async () => {
  try {
    // Test database connection (skip for demo)
    await prisma.$connect();
    console.log('✅ Database connection skipped for demo');

    // Start HTTP server with Socket.IO
    httpServer.listen(port, () => {
      console.log('🚀=====================================🚀');
      console.log(`🌟 Waddles Restaurant API v1.0.0`);
      console.log(`🌐 Server running at: http://localhost:${port}`);
      console.log(`📡 GraphQL endpoint: http://localhost:${port}/graphql`);
      console.log(`💬 Socket.IO Chat: ws://localhost:${port}`);
      console.log(`🔧 Environment: ${process.env.EXPRESS_ENV || 'development'}`);
      console.log(`📚 GraphQL Playground: ${process.env.EXPRESS_ENV !== 'production' ? 'Enabled' : 'Disabled'}`);
      console.log('🚀=====================================🚀');
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown handlers
process.on('SIGINT', async () => {
  console.log('\n🛑 SIGINT signal received: closing HTTP server');
  try {
    await prisma.$disconnect();
    console.log('✅ Database disconnection skipped for demo');
  } catch (error) {
    console.error('❌ Error disconnecting database:', error);
  }
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 SIGTERM signal received: closing HTTP server');
  try {
    await prisma.$disconnect();
    console.log('✅ Database disconnection skipped for demo');
  } catch (error) {
    console.error('❌ Error disconnecting database:', error);
  }
  process.exit(0);
});

// Start the server
startServer();

// const PORT = process.env.EXPRESS_PORT || 8080;
// app.listen(PORT, () => {
//   console.log(`Server is running on port ${PORT}`);
// });

export default app;
