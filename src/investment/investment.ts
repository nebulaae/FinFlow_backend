import { Router } from 'express';
import investmentController from './controller/investmentController';
import { authenticate } from '../../shared/middleware/auth';
import { validateBody } from '../../shared/middleware/validate';
import { transactionRateLimit } from '../../shared/middleware/rateLimit';

const router = Router();

// ─── Market Data (public) ─────────────────────────────────────────────────────
router.get('/stocks/market', investmentController.getStockMarket);
router.get('/crypto/market', investmentController.getCryptoMarket);
router.get('/price/:type/:symbol', investmentController.getAssetPrice);

// ─── Trading (authenticated) ──────────────────────────────────────────────────
router.use(authenticate);

router.post(
  '/stocks/buy',
  transactionRateLimit,
  validateBody(['symbol', 'quantity']),
  investmentController.buyStock
);
router.post(
  '/stocks/sell',
  transactionRateLimit,
  validateBody(['symbol', 'quantity']),
  investmentController.sellStock
);
router.post(
  '/crypto/buy',
  transactionRateLimit,
  validateBody(['symbol', 'quantity']),
  investmentController.buyCrypto
);
router.post(
  '/crypto/sell',
  transactionRateLimit,
  validateBody(['symbol', 'quantity']),
  investmentController.sellCrypto
);

// ─── Portfolio ────────────────────────────────────────────────────────────────
router.get('/portfolio', investmentController.getPortfolio);
router.get('/trades', investmentController.getTradeHistory);

export default router;
