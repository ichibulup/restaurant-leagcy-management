const timer = Date.now();

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import path from "path";
import dotenv from 'dotenv';
import cookieParser from "cookie-parser";
import session from "express-session";
import pc from 'picocolors'
import fs from 'fs';
import http from "http";

/* ROUTE IMPORTS - Lazy loaded for better startup performance */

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
// dotenv.config({ path: ".env.local" });
// const originalLog = console.log;
// console.log = () => {};
// dotenv.config();
// console.log = originalLog;

const app = express();

// Trust proxy for rate limiting behind reverse proxy
app.set('trust proxy', 1);

// Security middleware - should be first
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: false, // Disable if causes issues with assets
}));

// CORS - before other middleware
app.use(cors({
  origin: [
    process.env.EXPRESS_PUBLIC_CLIENT_URL!,
    process.env.EXPRESS_PUBLIC_MOBILE_URL!,
  ],
  credentials: true,
}));

// Compression middleware - compress responses
app.use(compression({
  filter: (req, res) => {
    if (req.headers['x-no-compression']) return false;
    return compression.filter(req, res);
  },
  level: 6 // Balance between speed and compression
}));

// Rate limiting - protect against DDoS
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' })); // Reduced from 50mb
app.use(express.urlencoded({
  extended: true,
  limit: '10mb'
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
app.use(morgan(` :method :url :status-color in :response-time-ms ${pc.dim(`(HTTP/:http-version, [:date[clf]], content-length: :res[content-length])`)}`)); // , process: :response-time-ms, :user-agent, :remote-addr, :remote-user, HTTP/:http-version, :referrer
app.use(cookieParser());
app.use(session({
  secret: process.env.EXPRESS_JWT_SECRET!,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.EXPRESS_ENV === 'production',
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24, // 24 hours
    sameSite: 'lax',
  }
}));

/* STATIC FILES */
/* UPLOAD MULTER CONFIG */

const directory = path.resolve(__dirname, "..", "public");
if (!fs.existsSync(directory)) fs.mkdirSync(directory, { recursive: true });
app.use("@/public", express.static(directory, {
  maxAge: '1d', // Cache static files for 1 day
  etag: true,
}));

// ================================
// 🛣️ API ROUTES - Lazy loaded for performance
// ================================

// Lazy load routes to improve startup time
const routes = [
  { path: '/auth', module: '@/routes/auth' },
  { path: '/user', module: '@/routes/user' },
  { path: '/notification', module: '@/routes/notification' },
  { path: '/organization', module: '@/routes/organization' },
  { path: '/restaurant', module: '@/routes/restaurant' },
  { path: '/inventory', module: '@/routes/inventory' },
  { path: '/supply', module: '@/routes/supply' },
  { path: '/category', module: '@/routes/category' },
  { path: '/menu', module: '@/routes/menu' },
  { path: '/marketplace', module: '@/routes/marketplace' },
  { path: '/delivery', module: '@/routes/delivery' },
  { path: '/order', module: '@/routes/order' },
  { path: '/finance', module: '@/routes/finance' },
  { path: '/wallet', module: '@/routes/wallet' },
  { path: '/promotion', module: '@/routes/promotion' },
  { path: '/feedback', module: '@/routes/feedback' },
  { path: '/analytics', module: '@/routes/analytics' },
];

// Register routes dynamically
routes.forEach(({ path, module }) => {
  app.use(path, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const route = await import(module);
      return route.default(req, res, next);
    } catch (error) {
      next(error);
    }
  });
});

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

app.get('/', (req: Request, res: Response) => {
  res.send('Restaurant Management API is running');
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.url} not found`
  });
});

// Global error handler
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', error);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.EXPRESS_ENV === 'production' ? 'Something went wrong' : error.message
  });
});

const httpServer = http.createServer(app);

// ================================
// 🚀 START SERVER WITH SOCKET.IO & GRAPHQL
// ================================

const port = process.env.EXPRESS_PORT || 8080;

async function startServer() {
  try {
    // Start HTTP server
    httpServer.listen(port, () => {
      const readyTime = Date.now() - timer;
      const formattedTime = readyTime < 1000 ? `${readyTime}ms` : `${(readyTime / 1000).toFixed(2)}s`;
      console.log(` ${pc.green(`✓`)} Server ready on port ${port} in ${formattedTime}`);
      console.log(` ${pc.dim(`→`)} Environment: ${process.env.EXPRESS_ENV || 'development'}`);
    });

  } catch (error) {
    console.log(` ${pc.red(`⨯`)} Failed to start server:`, error);
    process.exit(1);
  }
};

// Graceful shutdown handler
const gracefulShutdown = async (signal: string) => {
  console.log(`\n ${pc.yellow(`◆`)} ${signal} received, shutting down gracefully...`);
  
  httpServer.close(() => {
    console.log(` ${pc.green(`✓`)} HTTP server closed`);
  });

  // Give ongoing requests time to complete
  setTimeout(() => {
    console.log(` ${pc.yellow(`⚠`)} Forcing shutdown...`);
    process.exit(0);
  }, 10000); // 10 seconds timeout
};

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  console.error(` ${pc.red(`⨯`)} Uncaught Exception:`, error);
  gracefulShutdown('uncaughtException');
});

process.on('unhandledRejection', (reason, promise) => {
  console.error(` ${pc.red(`⨯`)} Unhandled Rejection at:`, promise, 'reason:', reason);
});
// Start the server
startServer();

export default app;
