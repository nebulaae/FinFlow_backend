import { Router } from 'express';
import savingsController from './controller/savingsController';
import { authenticate } from '../../shared/middleware/auth';
import { validateBody } from '../../shared/middleware/validate';

const router = Router();
router.use(authenticate);

router.post(
  '/',
  validateBody(['name', 'targetAmount']),
  savingsController.createGoal
);
router.get('/', savingsController.getGoals);
router.post(
  '/:id/deposit',
  validateBody(['amount']),
  savingsController.depositToGoal
);
router.post(
  '/:id/withdraw',
  validateBody(['amount']),
  savingsController.withdrawFromGoal
);
router.delete('/:id', savingsController.deleteGoal);

export default router;
