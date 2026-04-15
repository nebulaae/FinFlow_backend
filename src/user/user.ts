import { Router } from 'express';
import userController from './controller/userController';
import { authenticate } from '../../shared/middleware/auth';
import { validateBody } from '../../shared/middleware/validate';
import {
  authRateLimit,
  transactionRateLimit,
} from '../../shared/middleware/rateLimit';

const router = Router();

// ─── Public ──────────────────────────────────────────────────────────────────
router.post(
  '/register',
  authRateLimit,
  validateBody(['email', 'password', 'firstName', 'lastName']),
  userController.register
);
router.post(
  '/login',
  authRateLimit,
  validateBody(['email', 'password']),
  userController.login
);
router.post(
  '/refresh-token',
  validateBody(['refreshToken']),
  userController.refreshToken
);

// ─── Authenticated ────────────────────────────────────────────────────────────
router.post('/logout', authenticate, userController.logout);
router.get('/me', authenticate, userController.getProfile);
router.put('/me', authenticate, userController.updateProfile);
router.put(
  '/me/password',
  authenticate,
  validateBody(['currentPassword', 'newPassword']),
  userController.changePassword
);
router.put(
  '/me/pin',
  authenticate,
  validateBody(['pin']),
  userController.setPin
);

// ─── Financial ────────────────────────────────────────────────────────────────
router.post(
  '/deposit',
  authenticate,
  transactionRateLimit,
  validateBody(['amount']),
  userController.deposit
);
router.post(
  '/withdraw',
  authenticate,
  transactionRateLimit,
  validateBody(['amount']),
  userController.withdraw
);

// ─── Analytics ────────────────────────────────────────────────────────────────
router.get('/dashboard', authenticate, userController.getDashboard);

export default router;
