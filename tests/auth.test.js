const request = require('supertest');
const {
  db, app, cleanDatabase, seedLevelsAndCriteria, createParent, createAdmin, loginUser,
} = require('./setup');

let agent;

beforeAll(async () => {
  await db.migrate.latest();
  agent = request(app);
});

beforeEach(async () => {
  await cleanDatabase();
});

afterAll(async () => {
  await db.destroy();
});

describe('POST /api/v1/auth/register', () => {
  it('registers a new parent successfully', async () => {
    const res = await agent.post('/api/v1/auth/register').send({
      first_name: 'Jane',
      last_name: 'Doe',
      email: 'jane@test.com',
      phone_number: '07700900001',
      password: 'SecurePass1#',
      password_confirmation: 'SecurePass1#',
      terms_accepted: true,
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.first_name).toBe('Jane');
    expect(res.body.data.email).toBe('jane@test.com');
    expect(res.body.data.email_verified).toBe(false);

    // Verify user created in DB
    const user = await db('user').where({ email: 'jane@test.com' }).first();
    expect(user).toBeTruthy();
    expect(user.role).toBe('parent');
  });

  it('rejects duplicate email', async () => {
    await createParent({ email: 'dupe@test.com' });

    const res = await agent.post('/api/v1/auth/register').send({
      first_name: 'Jane',
      last_name: 'Doe',
      email: 'dupe@test.com',
      phone_number: '07700900002',
      password: 'SecurePass1#',
      password_confirmation: 'SecurePass1#',
      terms_accepted: true,
    });

    expect(res.status).toBe(422);
    expect(res.body.errors[0].code).toBe('EMAIL_ALREADY_EXISTS');
  });

  it('rejects weak password', async () => {
    const res = await agent.post('/api/v1/auth/register').send({
      first_name: 'Jane',
      last_name: 'Doe',
      email: 'jane2@test.com',
      phone_number: '07700900003',
      password: 'weak',
      password_confirmation: 'weak',
      terms_accepted: true,
    });

    expect(res.status).toBe(422);
    expect(res.body.errors.some(e => e.field === 'password')).toBe(true);
  });

  it('rejects missing required fields', async () => {
    const res = await agent.post('/api/v1/auth/register').send({
      email: 'partial@test.com',
    });

    expect(res.status).toBe(422);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });
});

describe('POST /api/v1/auth/login', () => {
  it('logs in a verified parent and returns tokens', async () => {
    const { user, password } = await createParent({ email: 'login@test.com' });

    const res = await agent.post('/api/v1/auth/login').send({
      email: 'login@test.com',
      password,
    });

    expect(res.status).toBe(200);
    expect(res.body.data.access_token).toBeTruthy();
    expect(res.body.data.refresh_token).toBeTruthy();
    expect(res.body.data.token_type).toBe('Bearer');
    expect(res.body.data.parent.email).toBe('login@test.com');
  });

  it('rejects unverified email', async () => {
    await createParent({ email: 'unverified@test.com', email_verified: false, email_verified_at: null });

    const res = await agent.post('/api/v1/auth/login').send({
      email: 'unverified@test.com',
      password: 'TestPass1#',
    });

    expect(res.status).toBe(403);
    expect(res.body.errors[0].code).toBe('EMAIL_NOT_VERIFIED');
  });

  it('rejects wrong password', async () => {
    await createParent({ email: 'wrong@test.com' });

    const res = await agent.post('/api/v1/auth/login').send({
      email: 'wrong@test.com',
      password: 'WrongPass1#',
    });

    expect(res.status).toBe(401);
    expect(res.body.errors[0].code).toBe('INVALID_CREDENTIALS');
  });

  it('increments failed login attempts', async () => {
    await createParent({ email: 'fail@test.com' });

    await agent.post('/api/v1/auth/login').send({ email: 'fail@test.com', password: 'Wrong1#aaa' });
    await agent.post('/api/v1/auth/login').send({ email: 'fail@test.com', password: 'Wrong1#bbb' });

    const user = await db('user').where({ email: 'fail@test.com' }).first();
    expect(user.failed_login_attempts).toBe(2);
  });
});

describe('Protected routes', () => {
  it('returns 401 without token', async () => {
    const res = await agent.get('/api/v1/parents/me');
    expect(res.status).toBe(401);
  });

  it('returns 401 with invalid token', async () => {
    const res = await agent.get('/api/v1/parents/me')
      .set('Authorization', 'Bearer invalid-token');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/v1/auth/logout', () => {
  it('clears refresh token on logout', async () => {
    const { user, password } = await createParent({ email: 'logout@test.com' });
    const token = await loginUser(agent, 'logout@test.com', password);

    const res = await agent.post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);

    const updated = await db('user').where({ id: user.id }).first();
    expect(updated.refresh_token).toBeNull();
  });
});

describe('POST /api/v1/auth/refresh-token', () => {
  it('issues new tokens with valid refresh token', async () => {
    const { password } = await createParent({ email: 'refresh@test.com' });

    const loginRes = await agent.post('/api/v1/auth/login').send({
      email: 'refresh@test.com',
      password,
    });

    expect(loginRes.status).toBe(200);
    const refreshToken = loginRes.body.data.refresh_token;

    const res = await agent.post('/api/v1/auth/refresh-token').send({
      refresh_token: refreshToken,
    });

    expect(res.status).toBe(200);
    expect(res.body.data.access_token).toBeTruthy();
    expect(res.body.data.refresh_token).toBeTruthy();
    expect(res.body.data.token_type).toBe('Bearer');
  });
});
