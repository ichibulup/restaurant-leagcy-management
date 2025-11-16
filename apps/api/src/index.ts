// Register path alias resolution BEFORE any @/ imports
// This enables @/ path resolution at runtime in compiled JavaScript
// Must use relative import to avoid circular dependency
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
