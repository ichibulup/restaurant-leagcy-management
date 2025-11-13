// Register tsconfig-paths for runtime path alias resolution
// This must run before any imports that use @/ path aliases
// Using a side-effect import that executes immediately
import 'tsconfig-paths/register';

import type { VercelRequest, VercelResponse } from '@vercel/node';
import app from '@/app';

// Vercel serverless function handler
// Express app is compatible with (req, res) signature
export default async (req: VercelRequest, res: VercelResponse) => {
  // Ensure Prisma connection is established (lazy connection)
  // In serverless, connections are reused across invocations
  try {
    // The Express app will handle the request
    return app(req, res);
  } catch (error) {
    console.error('Function invocation error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
