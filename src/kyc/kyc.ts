import { Router } from 'express';
import kycController from './controller/kycController';
import { authenticate } from '../../shared/middleware/auth';
import { validateBody } from '../../shared/middleware/validate';

const router = Router();
router.use(authenticate);

router.post(
  '/submit',
  validateBody(['documentType', 'documentNumber', 'fullName']),
  kycController.submitKyc
);
router.get('/status', kycController.getKycStatus);

export default router;
