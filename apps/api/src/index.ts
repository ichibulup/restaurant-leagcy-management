// @ts-nocheck
import app from '../app/index';

export default (req: any, res: any) => {
  // Express app là một request handler tương thích (req, res)
  return app(req, res);
};
