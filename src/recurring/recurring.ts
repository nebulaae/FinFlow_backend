import { Router } from 'express';
import recurringController from './controller/recurringController';
import { authenticate } from '../../shared/middleware/auth';
import { validateBody } from '../../shared/middleware/validate';

const router = Router();
router.use(authenticate);

router.post(
  '/',
  validateBody(['name', 'amount', 'frequency']),
  recurringController.createRecurring
);
router.get('/', recurringController.getUserRecurring);
router.patch('/:id/pause', recurringController.pauseRecurring);
router.patch('/:id/resume', recurringController.resumeRecurring);
router.patch('/:id/cancel', recurringController.cancelRecurring);
router.delete('/:id', recurringController.deleteRecurring);

export default router;
