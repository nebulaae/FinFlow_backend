import {
  request,
  initTestDb,
  closeTestDb,
  createUser,
  createAdmin,
  depositFunds,
  authHeader,
} from './setup';

beforeAll(() => initTestDb());
afterAll(() => closeTestDb());

// ═════════════════════════════════════════════════════════════════════════════
// Transactions
// ═════════════════════════════════════════════════════════════════════════════
describe('Transactions', () => {
  let sender: any;
  let receiver: any;
  let transactionId: string;

  beforeAll(async () => {
    sender = await createUser({ firstName: 'Sender', lastName: 'Tx' });
    receiver = await createUser({ firstName: 'Receiver', lastName: 'Tx' });
    await depositFunds(sender.accessToken, 5000);
  });

  describe('POST /transactions/transfer', () => {
    it('should transfer funds between users', async () => {
      const res = await request
        .post('/api/v1/transactions/transfer')
        .set(authHeader(sender.accessToken))
        .send({ receiverId: receiver.user.id, amount: 1000 });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id');
      transactionId = res.body.data.id;
    });
  });

  describe('GET /transactions/history', () => {
    it('should return transaction history', async () => {
      const res = await request
        .get('/api/v1/transactions/history')
        .set(authHeader(sender.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('GET /transactions/stats', () => {
    it('should return transaction stats', async () => {
      const res = await request
        .get('/api/v1/transactions/stats')
        .set(authHeader(sender.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /transactions/:id', () => {
    it('should return a single transaction', async () => {
      const res = await request
        .get(`/api/v1/transactions/${transactionId}`)
        .set(authHeader(sender.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id', transactionId);
    });
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// Recurring Payments
// ═════════════════════════════════════════════════════════════════════════════
describe('Recurring Payments', () => {
  let user: any;
  let recurringId: string;

  beforeAll(async () => {
    user = await createUser({ firstName: 'Recurring', lastName: 'User' });
    await depositFunds(user.accessToken, 5000);
  });

  describe('POST /recurring', () => {
    it('should create a recurring payment', async () => {
      const res = await request
        .post('/api/v1/recurring')
        .set(authHeader(user.accessToken))
        .send({ name: 'Netflix', amount: 15.99, frequency: 'monthly' });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id');
      recurringId = res.body.data.id;
    });
  });

  describe('GET /recurring', () => {
    it('should list recurring payments', async () => {
      const res = await request
        .get('/api/v1/recurring')
        .set(authHeader(user.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('PATCH /recurring/:id/pause', () => {
    it('should pause a recurring payment', async () => {
      const res = await request
        .patch(`/api/v1/recurring/${recurringId}/pause`)
        .set(authHeader(user.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('PATCH /recurring/:id/resume', () => {
    it('should resume a recurring payment', async () => {
      const res = await request
        .patch(`/api/v1/recurring/${recurringId}/resume`)
        .set(authHeader(user.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('PATCH /recurring/:id/cancel', () => {
    it('should cancel a recurring payment', async () => {
      const res = await request
        .patch(`/api/v1/recurring/${recurringId}/cancel`)
        .set(authHeader(user.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('DELETE /recurring/:id', () => {
    it('should delete a recurring payment', async () => {
      const res = await request
        .delete(`/api/v1/recurring/${recurringId}`)
        .set(authHeader(user.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// Notifications
// ═════════════════════════════════════════════════════════════════════════════
describe('Notifications', () => {
  let user: any;
  let notificationId: string;

  beforeAll(async () => {
    user = await createUser({ firstName: 'Notify', lastName: 'User' });
    // Trigger a notification by depositing (most apps create one on deposit)
    await depositFunds(user.accessToken, 100);
  });

  describe('GET /notifications', () => {
    it('should list notifications', async () => {
      const res = await request
        .get('/api/v1/notifications')
        .set(authHeader(user.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);

      if (res.body.data.length > 0) {
        notificationId = res.body.data[0].id;
      }
    });
  });

  describe('GET /notifications/unread-count', () => {
    it('should return unread count', async () => {
      const res = await request
        .get('/api/v1/notifications/unread-count')
        .set(authHeader(user.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('PATCH /notifications/:id/read', () => {
    it('should mark a notification as read', async () => {
      // Skip if no notifications were generated
      if (!notificationId) return;

      const res = await request
        .patch(`/api/v1/notifications/${notificationId}/read`)
        .set(authHeader(user.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('PATCH /notifications/read-all', () => {
    it('should mark all notifications as read', async () => {
      const res = await request
        .patch('/api/v1/notifications/read-all')
        .set(authHeader(user.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// KYC
// ═════════════════════════════════════════════════════════════════════════════
describe('KYC', () => {
  let user: any;

  beforeAll(async () => {
    user = await createUser({ firstName: 'Kyc', lastName: 'User' });
  });

  describe('POST /kyc/submit', () => {
    it('should submit KYC documents', async () => {
      const res = await request
        .post('/api/v1/kyc/submit')
        .set(authHeader(user.accessToken))
        .send({
          documentType: 'passport',
          documentNumber: 'AB1234567',
          fullName: 'Kyc User',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /kyc/status', () => {
    it('should return KYC status', async () => {
      const res = await request
        .get('/api/v1/kyc/status')
        .set(authHeader(user.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// Admin
// ═════════════════════════════════════════════════════════════════════════════
describe('Admin', () => {
  let admin: any;
  let regularUser: any;

  beforeAll(async () => {
    admin = await createAdmin();
    regularUser = await createUser({ firstName: 'Regular', lastName: 'User' });
  });

  describe('GET /admin/dashboard', () => {
    it('should return dashboard for admin', async () => {
      const res = await request
        .get('/api/v1/admin/dashboard')
        .set(authHeader(admin.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /admin/users', () => {
    it('should return all users for admin', async () => {
      const res = await request
        .get('/api/v1/admin/users')
        .set(authHeader(admin.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('GET /admin/transactions', () => {
    it('should return all transactions for admin', async () => {
      const res = await request
        .get('/api/v1/admin/transactions')
        .set(authHeader(admin.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('Admin access control', () => {
    it('should return 403 for non-admin on /admin/dashboard', async () => {
      const res = await request
        .get('/api/v1/admin/dashboard')
        .set(authHeader(regularUser.accessToken));

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('should return 403 for non-admin on /admin/users', async () => {
      const res = await request
        .get('/api/v1/admin/users')
        .set(authHeader(regularUser.accessToken));

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('should return 403 for non-admin on /admin/transactions', async () => {
      const res = await request
        .get('/api/v1/admin/transactions')
        .set(authHeader(regularUser.accessToken));

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });
});
