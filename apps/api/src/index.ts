import type { VercelRequest, VercelResponse } from '@vercel/node';
import app from '../app/index';

export default (req: VercelRequest, res: VercelResponse) => {
  // Express app là một request handler tương thích (req, res)
  return (app as any)(req, res);
};
