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

let user: any;
let goalId: string;

describe('Savings Goals', () => {
  beforeAll(async () => {
    user = await createUser({ firstName: 'Saver', lastName: 'Test' });
  });

  // ── POST /savings ─────────────────────────────────────────────────────────
  describe('POST /savings', () => {
    it('should create a savings goal', async () => {
      const res = await request
        .post('/api/v1/savings')
        .set(authHeader(user.accessToken))
        .send({ name: 'Vacation Fund', targetAmount: 5000 });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.name).toBe('Vacation Fund');
      expect(res.body.data.targetAmount).toBe(5000);
      goalId = res.body.data.id;
    });
  });

  // ── GET /savings ──────────────────────────────────────────────────────────
  describe('GET /savings', () => {
    it('should list goals with progress', async () => {
      const res = await request
        .get('/api/v1/savings')
        .set(authHeader(user.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });

  // ── POST /savings/:id/deposit ─────────────────────────────────────────────
  describe('POST /savings/:id/deposit', () => {
    it('should deposit to savings goal', async () => {
      // User needs funds first
      await depositFunds(user.accessToken, 3000);

      const res = await request
        .post(`/api/v1/savings/${goalId}/deposit`)
        .set(authHeader(user.accessToken))
        .send({ amount: 1000 });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should fail with insufficient funds', async () => {
      const res = await request
        .post(`/api/v1/savings/${goalId}/deposit`)
        .set(authHeader(user.accessToken))
        .send({ amount: 999999 });

      expect(res.status).toBeGreaterThanOrEqual(400);
      expect(res.body.success).toBe(false);
    });
  });

  // ── POST /savings/:id/withdraw ────────────────────────────────────────────
  describe('POST /savings/:id/withdraw', () => {
    it('should withdraw from savings goal', async () => {
      const res = await request
        .post(`/api/v1/savings/${goalId}/withdraw`)
        .set(authHeader(user.accessToken))
        .send({ amount: 500 });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  // ── DELETE /savings/:id ───────────────────────────────────────────────────
  describe('DELETE /savings/:id', () => {
    it('should delete the goal and return remaining funds', async () => {
      const res = await request
        .delete(`/api/v1/savings/${goalId}`)
        .set(authHeader(user.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
