import { Router } from 'express';
import transactionController from './controller/transactionController';
import { authenticate } from '../../shared/middleware/auth';
import { validateBody } from '../../shared/middleware/validate';
import { transactionRateLimit } from '../../shared/middleware/rateLimit';

const router = Router();

router.use(authenticate);

router.post(
  '/transfer',
  transactionRateLimit,
  validateBody(['receiverId', 'amount']),
  transactionController.transfer
);
router.get('/history', transactionController.getHistory);
router.get('/stats', transactionController.getStats);
router.get('/:id', transactionController.getById);

export default router;
