import {
  request,
  initTestDb,
  closeTestDb,
  createUser,
  depositFunds,
  authHeader,
} from './setup';

describe('Loans', () => {
  let token: string;
  let loanId: string;

  beforeAll(async () => {
    await initTestDb();
    const user = await createUser();
    token = user.accessToken;
    await depositFunds(token, 5000);
  });

  afterAll(async () => {
    await closeTestDb();
  });

  // ─── Loan Calculator ─────────────────────────────────────────────────────────

  describe('GET /loans/calculate', () => {
    it('returns a loan preview', async () => {
      const res = await request
        .get('/api/v1/loans/calculate')
        .set(authHeader(token))
        .query({ amount: 5000, termMonths: 12 });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('amount', 5000);
      expect(res.body.data).toHaveProperty('termMonths', 12);
      expect(res.body.data).toHaveProperty('interestRate');
      expect(res.body.data).toHaveProperty('monthlyPayment');
      expect(res.body.data).toHaveProperty('totalRepayable');
      expect(res.body.data).toHaveProperty('totalInterest');
      expect(res.body.data.totalRepayable).toBeGreaterThan(5000);
    });
  });

  // ─── Request Loan ────────────────────────────────────────────────────────────

  describe('POST /loans/request', () => {
    it('creates a loan successfully', async () => {
      const res = await request
        .post('/api/v1/loans/request')
        .set(authHeader(token))
        .send({ amount: 5000, termMonths: 12 });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data).toHaveProperty('amount');
      expect(res.body.data).toHaveProperty('termMonths', 12);
      expect(res.body.data).toHaveProperty('monthlyPayment');
      expect(res.body.data).toHaveProperty('totalRepayable');
      expect(res.body.data).toHaveProperty('status', 'active');

      loanId = res.body.data.id;
    });

    it('rejects amount too low ($50)', async () => {
      const res = await request
        .post('/api/v1/loans/request')
        .set(authHeader(token))
        .send({ amount: 50, termMonths: 12 });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('rejects term too long (100 months)', async () => {
      const res = await request
        .post('/api/v1/loans/request')
        .set(authHeader(token))
        .send({ amount: 5000, termMonths: 100 });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  // ─── List Loans ──────────────────────────────────────────────────────────────

  describe('GET /loans', () => {
    it('lists user loans', async () => {
      const res = await request
        .get('/api/v1/loans')
        .set(authHeader(token));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].id).toBe(loanId);
    });
  });

  // ─── Loan Details ────────────────────────────────────────────────────────────

  describe('GET /loans/:id', () => {
    it('returns loan details with repayments', async () => {
      const res = await request
        .get(`/api/v1/loans/${loanId}`)
        .set(authHeader(token));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('loan');
      expect(res.body.data).toHaveProperty('repayments');
      expect(res.body.data.loan.id).toBe(loanId);
      expect(Array.isArray(res.body.data.repayments)).toBe(true);
    });
  });

  // ─── Repayment Schedule ──────────────────────────────────────────────────────

  describe('GET /loans/:id/schedule', () => {
    it('returns repayment schedule with 12 items', async () => {
      const res = await request
        .get(`/api/v1/loans/${loanId}/schedule`)
        .set(authHeader(token));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(12);

      const first = res.body.data[0];
      expect(first).toHaveProperty('installmentNumber', 1);
      expect(first).toHaveProperty('amount');
      expect(first).toHaveProperty('principal');
      expect(first).toHaveProperty('interest');
      expect(first).toHaveProperty('status', 'pending');
    });
  });

  // ─── Make Repayment ──────────────────────────────────────────────────────────

  describe('POST /loans/:id/repay', () => {
    it('makes a repayment successfully', async () => {
      const res = await request
        .post(`/api/v1/loans/${loanId}/repay`)
        .set(authHeader(token))
        .send({});

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('repayment');
      expect(res.body.data).toHaveProperty('loanStatus', 'active');
      expect(res.body.data).toHaveProperty('newBalance');
      expect(res.body.data).toHaveProperty('remainingAmount');
    });

    it('returns 404 for non-existent loan', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const res = await request
        .post(`/api/v1/loans/${fakeId}/repay`)
        .set(authHeader(token))
        .send({});

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  // ─── Max Active Loans Limit ──────────────────────────────────────────────────

  describe('Active loans limit', () => {
    it('rejects the 4th active loan', async () => {
      // We already have 1 active loan. Request 2 more.
      await request
        .post('/api/v1/loans/request')
        .set(authHeader(token))
        .send({ amount: 1000, termMonths: 6 });

      await request
        .post('/api/v1/loans/request')
        .set(authHeader(token))
        .send({ amount: 1000, termMonths: 6 });

      // Now we have 3 active loans. The 4th should fail.
      const res = await request
        .post('/api/v1/loans/request')
        .set(authHeader(token))
        .send({ amount: 1000, termMonths: 6 });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toMatch(/maximum|3 active/i);
    });
  });
});
