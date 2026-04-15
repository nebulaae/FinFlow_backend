import { Request, Response, NextFunction } from 'express';
import { ValidationError } from '../utils/errorHandler';

export const validateBody = (fields: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const missing = fields.filter(
      (f) =>
        req.body[f] === undefined || req.body[f] === null || req.body[f] === ''
    );
    if (missing.length > 0) {
      next(
        new ValidationError(`Missing required fields: ${missing.join(', ')}`)
      );
      return;
    }
    next();
  };
};

export const validateEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
export const validatePin = (pin: string): boolean => /^\d{4}$/.test(pin);
export const validateAmount = (amount: any): boolean => {
  const n = parseFloat(amount);
  return !isNaN(n) && n > 0 && n <= 1_000_000;
};
