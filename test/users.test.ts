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

// ─── Registration ────────────────────────────────────────────────────────────

describe('POST /users/register', () => {
  it('should register a new user', async () => {
    const res = await request.post('/api/v1/users/register').send({
      email: 'newuser@test.com',
      password: 'password123',
      firstName: 'John',
      lastName: 'Doe',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('accessToken');
    expect(res.body.data).toHaveProperty('refreshToken');
    expect(res.body.data.user).toMatchObject({
      email: 'newuser@test.com',
      firstName: 'John',
      lastName: 'Doe',
    });
  });

  it('should reject duplicate email', async () => {
    const { email } = await createUser();

    const res = await request.post('/api/v1/users/register').send({
      email,
      password: 'password123',
      firstName: 'Dup',
      lastName: 'User',
    });

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.body.success).toBe(false);
  });

  it('should reject missing required fields', async () => {
    const res = await request.post('/api/v1/users/register').send({
      email: 'incomplete@test.com',
    });

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.body.success).toBe(false);
  });
});

// ─── Login ───────────────────────────────────────────────────────────────────

describe('POST /users/login', () => {
  let testEmail: string;
  const testPassword = 'password123';

  beforeAll(async () => {
    const created = await createUser({ email: 'login_test@test.com' });
    testEmail = created.email;
  });

  it('should login with valid credentials', async () => {
    const res = await request.post('/api/v1/users/login').send({
      email: testEmail,
      password: testPassword,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('accessToken');
    expect(res.body.data).toHaveProperty('refreshToken');
    expect(res.body.data.user.email).toBe(testEmail);
  });

  it('should reject wrong password', async () => {
    const res = await request.post('/api/v1/users/login').send({
      email: testEmail,
      password: 'wrongpassword',
    });

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.body.success).toBe(false);
  });

  it('should reject non-existent email', async () => {
    const res = await request.post('/api/v1/users/login').send({
      email: 'nobody@test.com',
      password: 'password123',
    });

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.body.success).toBe(false);
  });
});

// ─── Refresh Token ───────────────────────────────────────────────────────────

describe('POST /users/refresh-token', () => {
  let validRefreshToken: string;

  beforeAll(async () => {
    const created = await createUser();
    validRefreshToken = created.refreshToken;
  });

  it('should return a new access token with valid refresh token', async () => {
    const res = await request.post('/api/v1/users/refresh-token').send({
      refreshToken: validRefreshToken,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('accessToken');
  });

  it('should reject an invalid refresh token', async () => {
    const res = await request.post('/api/v1/users/refresh-token').send({
      refreshToken: 'invalid.token.value',
    });

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.body.success).toBe(false);
  });
});

// ─── Logout ──────────────────────────────────────────────────────────────────

describe('POST /users/logout', () => {
  it('should logout an authenticated user', async () => {
    const { accessToken } = await createUser();

    const res = await request
      .post('/api/v1/users/logout')
      .set(authHeader(accessToken));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

// ─── Profile ─────────────────────────────────────────────────────────────────

describe('GET /users/me', () => {
  it('should return the current user profile', async () => {
    const { accessToken, email } = await createUser();

    const res = await request
      .get('/api/v1/users/me')
      .set(authHeader(accessToken));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('email', email);
    expect(res.body.data).toHaveProperty('firstName');
    expect(res.body.data).toHaveProperty('lastName');
  });
});

describe('PUT /users/me', () => {
  it('should update firstName and phone', async () => {
    const { accessToken } = await createUser();

    const res = await request
      .put('/api/v1/users/me')
      .set(authHeader(accessToken))
      .send({ firstName: 'Updated', phone: '+1234567890' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    // Verify the update persisted
    const profile = await request
      .get('/api/v1/users/me')
      .set(authHeader(accessToken));

    expect(profile.body.data.firstName).toBe('Updated');
    expect(profile.body.data.phone).toBe('+1234567890');
  });
});

// ─── Change Password ─────────────────────────────────────────────────────────

describe('PUT /users/me/password', () => {
  it('should change password with correct current password', async () => {
    const { accessToken, password } = await createUser();

    const res = await request
      .put('/api/v1/users/me/password')
      .set(authHeader(accessToken))
      .send({ currentPassword: password, newPassword: 'newPassword456' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should reject wrong current password', async () => {
    const { accessToken } = await createUser();

    const res = await request
      .put('/api/v1/users/me/password')
      .set(authHeader(accessToken))
      .send({ currentPassword: 'wrongCurrent', newPassword: 'newPassword456' });

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.body.success).toBe(false);
  });
});

// ─── PIN ─────────────────────────────────────────────────────────────────────

describe('PUT /users/me/pin', () => {
  it('should set a valid 4-digit PIN', async () => {
    const { accessToken } = await createUser();

    const res = await request
      .put('/api/v1/users/me/pin')
      .set(authHeader(accessToken))
      .send({ pin: '1234' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should reject a non-4-digit PIN', async () => {
    const { accessToken } = await createUser();

    const res = await request
      .put('/api/v1/users/me/pin')
      .set(authHeader(accessToken))
      .send({ pin: '12' });

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.body.success).toBe(false);
  });
});

// ─── Deposit ─────────────────────────────────────────────────────────────────

describe('POST /users/deposit', () => {
  it('should deposit funds successfully', async () => {
    const { accessToken } = await createUser();

    const res = await depositFunds(accessToken, 500);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should reject zero amount', async () => {
    const { accessToken } = await createUser();

    const res = await depositFunds(accessToken, 0);

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.body.success).toBe(false);
  });

  it('should reject negative amount', async () => {
    const { accessToken } = await createUser();

    const res = await depositFunds(accessToken, -100);

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.body.success).toBe(false);
  });
});

// ─── Withdraw ────────────────────────────────────────────────────────────────

describe('POST /users/withdraw', () => {
  it('should withdraw funds when balance is sufficient', async () => {
    const { accessToken } = await createUser();
    await depositFunds(accessToken, 1000);

    const res = await request
      .post('/api/v1/users/withdraw')
      .set(authHeader(accessToken))
      .send({ amount: 200 });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should reject withdrawal when funds are insufficient', async () => {
    const { accessToken } = await createUser();
    // No deposit — balance is 0

    const res = await request
      .post('/api/v1/users/withdraw')
      .set(authHeader(accessToken))
      .send({ amount: 5000 });

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.body.success).toBe(false);
  });
});

// ─── Dashboard ───────────────────────────────────────────────────────────────

describe('GET /users/dashboard', () => {
  it('should return dashboard stats', async () => {
    const { accessToken } = await createUser();
    await depositFunds(accessToken, 250);

    const res = await request
      .get('/api/v1/users/dashboard')
      .set(authHeader(accessToken));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();
  });
});
