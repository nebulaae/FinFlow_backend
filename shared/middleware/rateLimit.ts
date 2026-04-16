import { Request, Response, NextFunction } from 'express';

interface RateLimitStore {
  [key: string]: { count: number; resetTime: number };
}
const store: RateLimitStore = {};

export const rateLimit = (options: {
  windowMs: number;
  max: number;
  message?: string;
}) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (process.env.NODE_ENV === 'test') { next(); return; }
    const key = req.ip || 'unknown';
    const now = Date.now();
    if (!store[key] || now > store[key].resetTime) {
      store[key] = { count: 1, resetTime: now + options.windowMs };
      next();
      return;
    }
    store[key].count++;
    if (store[key].count > options.max) {
      res.status(429).json({
        success: false,
        error: options.message || 'Too many requests, please try again later',
        retryAfter: Math.ceil((store[key].resetTime - now) / 1000),
      });
      return;
    }
    next();
  };
};

export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many auth attempts',
});
export const apiRateLimit = rateLimit({ windowMs: 60 * 1000, max: 100 });
export const transactionRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: 'Too many transaction requests',
});
