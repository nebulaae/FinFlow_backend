import {
  request,
  initTestDb,
  closeTestDb,
  createUser,
  authHeader,
} from './setup';

beforeAll(() => initTestDb());
afterAll(() => closeTestDb());

let userA: any;
let userB: any;
let contactId: string;

describe('Contacts', () => {
  beforeAll(async () => {
    userA = await createUser({ firstName: 'Alice', lastName: 'Contact' });
    userB = await createUser({ firstName: 'Bob', lastName: 'Contact' });
  });

  // ── POST /contacts ────────────────────────────────────────────────────────
  describe('POST /contacts', () => {
    it('should add a contact by email', async () => {
      const res = await request
        .post('/api/v1/contacts')
        .set(authHeader(userA.accessToken))
        .send({ identifier: userB.email });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id');
      contactId = res.body.data.id;
    });

    it('should fail when adding yourself', async () => {
      const res = await request
        .post('/api/v1/contacts')
        .set(authHeader(userA.accessToken))
        .send({ identifier: userA.email });

      expect(res.status).toBeGreaterThanOrEqual(400);
      expect(res.body.success).toBe(false);
    });

    it('should fail when adding a duplicate contact', async () => {
      const res = await request
        .post('/api/v1/contacts')
        .set(authHeader(userA.accessToken))
        .send({ identifier: userB.email });

      expect(res.status).toBeGreaterThanOrEqual(400);
      expect(res.body.success).toBe(false);
    });
  });

  // ── GET /contacts ─────────────────────────────────────────────────────────
  describe('GET /contacts', () => {
    it('should list contacts', async () => {
      const res = await request
        .get('/api/v1/contacts')
        .set(authHeader(userA.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });

  // ── PATCH /contacts/:id/favorite ──────────────────────────────────────────
  describe('PATCH /contacts/:id/favorite', () => {
    it('should toggle favorite on a contact', async () => {
      const res = await request
        .patch(`/api/v1/contacts/${contactId}/favorite`)
        .set(authHeader(userA.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  // ── DELETE /contacts/:id ──────────────────────────────────────────────────
  describe('DELETE /contacts/:id', () => {
    it('should remove a contact', async () => {
      const res = await request
        .delete(`/api/v1/contacts/${contactId}`)
        .set(authHeader(userA.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  // ── GET /contacts/activity ────────────────────────────────────────────────
  describe('GET /contacts/activity', () => {
    it('should return the activity feed', async () => {
      const res = await request
        .get('/api/v1/contacts/activity')
        .set(authHeader(userA.accessToken));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
