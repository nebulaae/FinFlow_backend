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

// ─── Issue Card ──────────────────────────────────────────────────────────────

describe('POST /cards/issue', () => {
  it('should issue a virtual card', async () => {
    const { accessToken } = await createUser();
    await depositFunds(accessToken, 1000);

    const res = await request
      .post('/api/v1/cards/issue')
      .set(authHeader(accessToken));

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('id');
  });
});

// ─── List Cards ──────────────────────────────────────────────────────────────

describe('GET /cards', () => {
  it('should list all cards for the user', async () => {
    const { accessToken } = await createUser();
    await depositFunds(accessToken, 1000);

    // Issue a card first
    await request.post('/api/v1/cards/issue').set(authHeader(accessToken));

    const res = await request
      .get('/api/v1/cards')
      .set(authHeader(accessToken));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
  });
});

// ─── Card Details ────────────────────────────────────────────────────────────

describe('GET /cards/:id', () => {
  it('should return card details', async () => {
    const { accessToken } = await createUser();
    await depositFunds(accessToken, 1000);

    const issueRes = await request
      .post('/api/v1/cards/issue')
      .set(authHeader(accessToken));
    const cardId = issueRes.body.data.id;

    const res = await request
      .get(`/api/v1/cards/${cardId}`)
      .set(authHeader(accessToken));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('id', cardId);
  });
});

// ─── Block Card ──────────────────────────────────────────────────────────────

describe('PATCH /cards/:id/block', () => {
  it('should block a card', async () => {
    const { accessToken } = await createUser();
    await depositFunds(accessToken, 1000);

    const issueRes = await request
      .post('/api/v1/cards/issue')
      .set(authHeader(accessToken));
    const cardId = issueRes.body.data.id;

    const res = await request
      .patch(`/api/v1/cards/${cardId}/block`)
      .set(authHeader(accessToken));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

// ─── Unblock Card ────────────────────────────────────────────────────────────

describe('PATCH /cards/:id/unblock', () => {
  it('should unblock a previously blocked card', async () => {
    const { accessToken } = await createUser();
    await depositFunds(accessToken, 1000);

    const issueRes = await request
      .post('/api/v1/cards/issue')
      .set(authHeader(accessToken));
    const cardId = issueRes.body.data.id;

    // Block first
    await request
      .patch(`/api/v1/cards/${cardId}/block`)
      .set(authHeader(accessToken));

    // Then unblock
    const res = await request
      .patch(`/api/v1/cards/${cardId}/unblock`)
      .set(authHeader(accessToken));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

// ─── Set Default Card ────────────────────────────────────────────────────────

describe('PATCH /cards/:id/default', () => {
  it('should set a card as default', async () => {
    const { accessToken } = await createUser();
    await depositFunds(accessToken, 1000);

    const issueRes = await request
      .post('/api/v1/cards/issue')
      .set(authHeader(accessToken));
    const cardId = issueRes.body.data.id;

    const res = await request
      .patch(`/api/v1/cards/${cardId}/default`)
      .set(authHeader(accessToken));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

// ─── Update Card Limits ──────────────────────────────────────────────────────

describe('PUT /cards/:id/limit', () => {
  it('should update daily and monthly limits', async () => {
    const { accessToken } = await createUser();
    await depositFunds(accessToken, 1000);

    const issueRes = await request
      .post('/api/v1/cards/issue')
      .set(authHeader(accessToken));
    const cardId = issueRes.body.data.id;

    const res = await request
      .put(`/api/v1/cards/${cardId}/limit`)
      .set(authHeader(accessToken))
      .send({ dailyLimit: 500, monthlyLimit: 5000 });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

// ─── Delete Card ─────────────────────────────────────────────────────────────

describe('DELETE /cards/:id', () => {
  it('should delete a card', async () => {
    const { accessToken } = await createUser();
    await depositFunds(accessToken, 1000);

    const issueRes = await request
      .post('/api/v1/cards/issue')
      .set(authHeader(accessToken));
    const cardId = issueRes.body.data.id;

    const res = await request
      .delete(`/api/v1/cards/${cardId}`)
      .set(authHeader(accessToken));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    // Verify card is gone
    const detailRes = await request
      .get(`/api/v1/cards/${cardId}`)
      .set(authHeader(accessToken));

    expect(detailRes.status).toBeGreaterThanOrEqual(400);
  });
});

// ─── Cross-user access ──────────────────────────────────────────────────────

describe('Card ownership isolation', () => {
  it('should not allow another user to access a card they do not own', async () => {
    // User A creates a card
    const userA = await createUser();
    await depositFunds(userA.accessToken, 1000);

    const issueRes = await request
      .post('/api/v1/cards/issue')
      .set(authHeader(userA.accessToken));
    const cardId = issueRes.body.data.id;

    // User B tries to access User A's card
    const userB = await createUser();

    const detailRes = await request
      .get(`/api/v1/cards/${cardId}`)
      .set(authHeader(userB.accessToken));

    expect([403, 404]).toContain(detailRes.status);
    expect(detailRes.body.success).toBe(false);
  });

  it('should not allow another user to block a card they do not own', async () => {
    const userA = await createUser();
    await depositFunds(userA.accessToken, 1000);

    const issueRes = await request
      .post('/api/v1/cards/issue')
      .set(authHeader(userA.accessToken));
    const cardId = issueRes.body.data.id;

    const userB = await createUser();

    const res = await request
      .patch(`/api/v1/cards/${cardId}/block`)
      .set(authHeader(userB.accessToken));

    expect([403, 404]).toContain(res.status);
    expect(res.body.success).toBe(false);
  });

  it('should not allow another user to delete a card they do not own', async () => {
    const userA = await createUser();
    await depositFunds(userA.accessToken, 1000);

    const issueRes = await request
      .post('/api/v1/cards/issue')
      .set(authHeader(userA.accessToken));
    const cardId = issueRes.body.data.id;

    const userB = await createUser();

    const res = await request
      .delete(`/api/v1/cards/${cardId}`)
      .set(authHeader(userB.accessToken));

    expect([403, 404]).toContain(res.status);
    expect(res.body.success).toBe(false);
  });
});
