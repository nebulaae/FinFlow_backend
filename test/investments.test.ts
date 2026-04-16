import {
  request,
  initTestDb,
  closeTestDb,
  createUser,
  depositFunds,
  authHeader,
} from './setup';

describe('Investments', () => {
  let token: string;

  beforeAll(async () => {
    await initTestDb();
  });

  afterAll(async () => {
    await closeTestDb();
  });

  // ─── Market Data (public) ────────────────────────────────────────────────────

  describe('GET /investments/stocks/market', () => {
    it('returns the stock list without auth', async () => {
      const res = await request.get('/api/v1/investments/stocks/market');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });

    it('filters stocks by search query', async () => {
      const res = await request
        .get('/api/v1/investments/stocks/market')
        .query({ search: 'AAPL' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);

      const symbols = res.body.data.map((s: any) => s.symbol);
      expect(symbols).toContain('AAPL');
    });
  });

  describe('GET /investments/crypto/market', () => {
    it('returns the crypto list without auth', async () => {
      const res = await request.get('/api/v1/investments/crypto/market');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });

  // ─── Single Asset Price ──────────────────────────────────────────────────────

  describe('GET /investments/price/:type/:symbol', () => {
    it('returns the price for a stock', async () => {
      const res = await request.get('/api/v1/investments/price/stock/AAPL');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('price');
      expect(res.body.data).toHaveProperty('symbol', 'AAPL');
    });

    it('returns the price for a crypto', async () => {
      const res = await request.get('/api/v1/investments/price/crypto/BTC');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('price');
      expect(res.body.data).toHaveProperty('symbol', 'BTC');
    });
  });

  // ─── Stock Trading ───────────────────────────────────────────────────────────

  describe('POST /investments/stocks/buy', () => {
    beforeAll(async () => {
      const user = await createUser();
      token = user.accessToken;
      await depositFunds(token, 50000);
    });

    it('buys stock successfully', async () => {
      const res = await request
        .post('/api/v1/investments/stocks/buy')
        .set(authHeader(token))
        .send({ symbol: 'AAPL', quantity: 2 });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.trade).toBeDefined();
      expect(res.body.data.trade.symbol).toBe('AAPL');
      expect(res.body.data.trade.quantity).toBe(2);
      expect(res.body.data.newBalance).toBeDefined();
    });

    it('rejects buy with insufficient funds', async () => {
      const poorUser = await createUser();
      await depositFunds(poorUser.accessToken, 1); // only $1

      const res = await request
        .post('/api/v1/investments/stocks/buy')
        .set(authHeader(poorUser.accessToken))
        .send({ symbol: 'AAPL', quantity: 100 });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });

    it('rejects buy with invalid quantity (0)', async () => {
      const res = await request
        .post('/api/v1/investments/stocks/buy')
        .set(authHeader(token))
        .send({ symbol: 'AAPL', quantity: 0 });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /investments/stocks/sell', () => {
    it('sells stock successfully', async () => {
      const res = await request
        .post('/api/v1/investments/stocks/sell')
        .set(authHeader(token))
        .send({ symbol: 'AAPL', quantity: 1 });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.trade).toBeDefined();
      expect(res.body.data.trade.quantity).toBe(1);
      expect(res.body.data.newBalance).toBeDefined();
    });

    it('rejects selling more than owned', async () => {
      const res = await request
        .post('/api/v1/investments/stocks/sell')
        .set(authHeader(token))
        .send({ symbol: 'AAPL', quantity: 9999 });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });
  });

  // ─── Crypto Trading ──────────────────────────────────────────────────────────

  describe('POST /investments/crypto/buy', () => {
    it('buys crypto successfully', async () => {
      const res = await request
        .post('/api/v1/investments/crypto/buy')
        .set(authHeader(token))
        .send({ symbol: 'BTC', quantity: 0.01 });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.trade).toBeDefined();
      expect(res.body.data.trade.symbol).toBe('BTC');
    });
  });

  describe('POST /investments/crypto/sell', () => {
    it('sells crypto successfully', async () => {
      const res = await request
        .post('/api/v1/investments/crypto/sell')
        .set(authHeader(token))
        .send({ symbol: 'BTC', quantity: 0.005 });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.trade).toBeDefined();
    });
  });

  // ─── Portfolio ───────────────────────────────────────────────────────────────

  describe('GET /investments/portfolio', () => {
    it('returns portfolio with P&L', async () => {
      const res = await request
        .get('/api/v1/investments/portfolio')
        .set(authHeader(token));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('positions');
      expect(res.body.data).toHaveProperty('summary');
      expect(Array.isArray(res.body.data.positions)).toBe(true);
      expect(res.body.data.positions.length).toBeGreaterThan(0);

      const position = res.body.data.positions[0];
      expect(position).toHaveProperty('currentPrice');
      expect(position).toHaveProperty('currentValue');
      expect(position).toHaveProperty('pnl');
      expect(position).toHaveProperty('pnlPercent');

      expect(res.body.data.summary).toHaveProperty('totalValue');
      expect(res.body.data.summary).toHaveProperty('totalInvested');
      expect(res.body.data.summary).toHaveProperty('totalPnl');
    });

    it('filters portfolio by type', async () => {
      const res = await request
        .get('/api/v1/investments/portfolio')
        .query({ type: 'crypto' })
        .set(authHeader(token));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      for (const pos of res.body.data.positions) {
        expect(pos.assetType).toBe('crypto');
      }
    });
  });

  // ─── Trade History ───────────────────────────────────────────────────────────

  describe('GET /investments/trades', () => {
    it('returns trade history', async () => {
      const res = await request
        .get('/api/v1/investments/trades')
        .set(authHeader(token));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('data');
      expect(res.body.data).toHaveProperty('meta');
      expect(Array.isArray(res.body.data.data)).toBe(true);
      // We made at least 4 trades: buy stock, sell stock, buy crypto, sell crypto
      expect(res.body.data.data.length).toBeGreaterThanOrEqual(4);
    });
  });
});
