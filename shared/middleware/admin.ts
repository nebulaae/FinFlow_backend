import { Response, NextFunction } from 'express';
import { AuthRequest, UserRole } from '../types/types';

export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user || req.user.role !== UserRole.ADMIN) {
    res.status(403).json({ success: false, error: 'Admin access required' });
    return;
  }
  next();
};
