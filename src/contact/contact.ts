import { Router } from 'express';
import contactController from './controller/contactController';
import { authenticate } from '../../shared/middleware/auth';
import { validateBody } from '../../shared/middleware/validate';

const router = Router();
router.use(authenticate);

router.post('/', validateBody(['identifier']), contactController.addContact);
router.get('/', contactController.getContacts);
router.get('/activity', contactController.getContactActivity);
router.patch('/:id/favorite', contactController.toggleFavorite);
router.delete('/:id', contactController.removeContact);

export default router;
