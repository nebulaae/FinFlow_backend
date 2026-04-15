import { Router } from 'express';
import serviceController from './controller/serviceController';
import { authenticate } from '../../shared/middleware/auth';
import { validateBody } from '../../shared/middleware/validate';

const router = Router();

// Публичный роут: получение списка сервисов
router.get('/', serviceController.getServices);

// Защищенный роут: оплата сервиса
router.post(
  '/pay',
  authenticate,
  validateBody(['serviceId', 'amount']),
  serviceController.pay
);

export default router;
