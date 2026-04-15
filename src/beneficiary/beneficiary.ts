import { Router } from 'express';
import beneficiaryController from './controller/beneficiaryController';
import { authenticate } from '../../shared/middleware/auth';
import { validateBody } from '../../shared/middleware/validate';

const router = Router();
router.use(authenticate);

router.post('/', validateBody(['name']), beneficiaryController.add);
router.get('/', beneficiaryController.getList);
router.delete('/:id', beneficiaryController.remove);

export default router;
