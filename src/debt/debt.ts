import { Router } from 'express';
import debtController from './controller/debtController';
import { authenticate } from '../../shared/middleware/auth';
import { validateBody } from '../../shared/middleware/validate';
import { transactionRateLimit } from '../../shared/middleware/rateLimit';

const router = Router();
router.use(authenticate);

router.post(
  '/lend',
  transactionRateLimit,
  validateBody(['borrowerId', 'amount']),
  debtController.lendMoney
);
router.post('/:id/confirm', debtController.confirmDebt);
router.post('/:id/reject', debtController.rejectDebt);
router.post(
  '/:id/repay',
  transactionRateLimit,
  validateBody(['amount']),
  debtController.repayDebt
);
router.get('/', debtController.getUserDebts);
router.get('/pending', debtController.getPendingDebts);
router.get('/:id', debtController.getDebtDetails);

export default router;
