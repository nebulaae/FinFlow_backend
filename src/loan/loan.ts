import { Router } from 'express';
import loanController from './controller/loanController';
import { authenticate } from '../../shared/middleware/auth';
import { validateBody } from '../../shared/middleware/validate';
import { transactionRateLimit } from '../../shared/middleware/rateLimit';

const router = Router();
router.use(authenticate);

router.post(
  '/request',
  transactionRateLimit,
  validateBody(['amount', 'termMonths']),
  loanController.requestLoan
);
router.post('/:id/repay', transactionRateLimit, loanController.makeRepayment);
router.get('/', loanController.getUserLoans);
router.get('/calculate', loanController.calculatePreview);
router.get('/:id', loanController.getLoanDetails);
router.get('/:id/schedule', loanController.getRepaymentSchedule);

export default router;
