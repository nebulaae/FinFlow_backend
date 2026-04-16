/**
 * Test setup — initialises an in-memory SQLite database before each suite.
 * Provides helper functions for auth and user creation.
 */

import express from 'express';
import db from '../shared/config/database';
import { setupAssociations } from '../shared/models/associations';
import mainRouter from '../src/router';
import supertest from 'supertest';

// Import models to register them
import '../src/user/models/User';
import '../src/card/models/Card';
import '../src/transaction/model/Transaction';
import '../src/service/models/Service';
import '../src/beneficiary/models/Beneficiary';
import '../src/investment/models/Portfolio';
import '../src/investment/models/Trade';
import '../src/loan/models/Loan';
import '../src/loan/models/LoanRepayment';
import '../src/debt/models/Debt';
import '../src/contact/models/Contact';
import '../src/savings/models/SavingsGoal';
import '../src/recurring/models/RecurringPayment';
import '../src/notification/models/Notification';
import '../src/kyc/models/KycRecord';

// Build Express app
const app = express();
app.use(express.json());
app.use('/api/v1/', mainRouter);

export const request = supertest(app);

// ─── DB lifecycle ─────────────────────────────────────────────────────────────
export async function initTestDb() {
  setupAssociations();
  await db.sync({ force: true });
}

export async function closeTestDb() {
  await db.close();
}

// ─── User helpers ─────────────────────────────────────────────────────────────
export async function createUser(overrides: any = {}) {
  const data = {
    email: `user_${Date.now()}_${Math.random().toString(36).slice(2, 6)}@test.com`,
    password: 'password123',
    firstName: overrides.firstName || 'Test',
    lastName: overrides.lastName || 'User',
    ...overrides,
  };

  const res = await request
    .post('/api/v1/users/register')
    .send(data);

  if (res.status !== 201) {
    throw new Error(`createUser failed: ${res.status} ${JSON.stringify(res.body)}`);
  }

  return {
    user: res.body.data?.user,
    accessToken: res.body.data?.accessToken,
    refreshToken: res.body.data?.refreshToken,
    email: data.email,
    password: data.password,
  };
}

export async function createAdmin() {
  const result = await createUser({ firstName: 'Admin', lastName: 'User' });
  // Manually set role to admin
  const User = (await import('../src/user/models/User')).default;
  await User.update({ role: 'admin' } as any, { where: { id: result.user.id } });

  // Re-login to get token with admin role
  const loginRes = await request
    .post('/api/v1/users/login')
    .send({ email: result.email, password: result.password });

  return {
    ...result,
    user: loginRes.body.data?.user,
    accessToken: loginRes.body.data?.accessToken,
  };
}

export async function depositFunds(token: string, amount: number) {
  return request
    .post('/api/v1/users/deposit')
    .set('Authorization', `Bearer ${token}`)
    .send({ amount });
}

export function authHeader(token: string) {
  return { Authorization: `Bearer ${token}` };
}
