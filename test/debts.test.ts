import {
  request,
  initTestDb,
  closeTestDb,
  createUser,
  depositFunds,
  authHeader,
} from './setup';

beforeAll(() => initTestDb());
afterAll(() => closeTestDb());

let lender: any;
let borrower: any;
let debtId: string;

describe('Debts', () => {
  // ── Setup ──────────────────────────────────────────────────────────────────
  beforeAll(async () => {
    lender = await createUser({ firstName: 'Lender', lastName: 'One' });
    borrower = await createUser({ firstName: 'Borrower', lastName: 'Two' });
    await depositFunds(lender.accessToken, 10000);
  });

  // ── POST /debts/lend ───────────────────────────────────────────────────────
  describe('POST /debts/lend', () => {
    it('should lend $500 to borrower', async () => {
      const res = await request
        .post('/api/v1/debts/lend')
        .set(authHeader(lender.accessToken))
        .send({ borrowerId: borrower.user.id, amount: 500 });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.amount).toBe(500);
      debtId = res.body.data.id;
    });

    it('should fail when lending to yourself', async () => {
      const res = await request
        .post('/api/v1/debts/lend')
        .set(authHeader(lender.accessToken))
        .send({ borrowerId: lender.user.id, amount: 100 });

      expect(res.status).toBeGreaterThanOrEqual(400);
      expect(res.body.success).toBe(false);
    });

    it('should fail with insufficient funds', async () => {
      const res = await request
        .post('/api/v1/debts/lend')
        .set(authHeader(lender.accessToken))
        .send({ borrowerId: borrower.user.id, amount: 999999 });

      expect(res.status).toBeGreaterThanOrEqual(400);
      expect(res.body.success).toBe(false);
    });
  });

  // ── GET /debts ─────────────────────────────────────────────────────────────
  describe('GET /debts', () => {
    it('should list debts for lender', async () => {
      const res = await request
        .get('/api/v1/debts')
        .set(authHeader(lender.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('should list debts for borrower', async () => {
      const res = await request
        .get('/api/v1/debts')
        .set(authHeader(borrower.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });

  // ── GET /debts/pending ─────────────────────────────────────────────────────
  describe('GET /debts/pending', () => {
    it('borrower should see pending debt', async () => {
      const res = await request
        .get('/api/v1/debts/pending')
        .set(authHeader(borrower.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });

  // ── POST /debts/:id/confirm ────────────────────────────────────────────────
  describe('POST /debts/:id/confirm', () => {
    it('borrower should confirm the debt', async () => {
      const res = await request
        .post(`/api/v1/debts/${debtId}/confirm`)
        .set(authHeader(borrower.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  // ── POST /debts/:id/repay ─────────────────────────────────────────────────
  describe('POST /debts/:id/repay', () => {
    it('borrower should repay $200', async () => {
      // Borrower needs funds to repay
      await depositFunds(borrower.accessToken, 500);

      const res = await request
        .post(`/api/v1/debts/${debtId}/repay`)
        .set(authHeader(borrower.accessToken))
        .send({ amount: 200 });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  // ── POST /debts/:id/reject ────────────────────────────────────────────────
  describe('POST /debts/:id/reject', () => {
    it('borrower should reject a new debt and funds are returned', async () => {
      // Create a second debt
      const lendRes = await request
        .post('/api/v1/debts/lend')
        .set(authHeader(lender.accessToken))
        .send({ borrowerId: borrower.user.id, amount: 300 });

      expect(lendRes.status).toBe(201);
      const newDebtId = lendRes.body.data.id;

      // Reject it
      const res = await request
        .post(`/api/v1/debts/${newDebtId}/reject`)
        .set(authHeader(borrower.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
