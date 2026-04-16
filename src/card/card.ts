import { Router } from 'express';
import cardController from './controller/cardController';
import { authenticate } from '../../shared/middleware/auth';
import { validateBody } from '../../shared/middleware/validate';

const router = Router();
router.use(authenticate);

// ─── Card Management ─────────────────────────────────────────────────────
router.post('/issue', cardController.issueCard);
router.get('/', cardController.getCards);
router.get('/:id', cardController.getCardDetails);

// ─── Card Actions ────────────────────────────────────────────────────────
router.patch('/:id/block', cardController.blockCard);
router.patch('/:id/unblock', cardController.unblockCard);
router.patch('/:id/default', cardController.setDefaultCard);
router.put(
  '/:id/limit',
  validateBody(['dailyLimit', 'monthlyLimit']),
  cardController.updateCardLimit
);
router.delete('/:id', cardController.deleteCard);

export default router;
