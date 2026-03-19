const request = require('supertest');
const {
  db, app, cleanDatabase, seedLevelsAndCriteria,
  createParent, createInstructor, createAdmin, createChild, loginUser,
} = require('./setup');

let agent, levels, adminData;

beforeAll(async () => {
  await db.migrate.latest();
  agent = request(app);
});

beforeEach(async () => {
  await cleanDatabase();
  levels = await seedLevelsAndCriteria();
  adminData = await createAdmin({ email: 'admin@test.com' });
});

afterAll(async () => {
  await db.destroy();
});

describe('Admin Dashboard', () => {
  it('GET /admin/dashboard returns stats', async () => {
    const token = await loginUser(agent, 'admin@test.com', adminData.password);

    // Create some data
    const { parent } = await createParent({ email: 'p1@test.com' });
    await createChild(parent.id, levels[0].id);
    await createChild(parent.id, levels[1].id);
    await createInstructor(adminData.admin.id, { email: 'i1@test.com' });

    const res = await agent.get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.total_parents).toBe(1);
    expect(res.body.data.total_children).toBe(2);
    expect(res.body.data.total_instructors).toBe(1);
  });
});

describe('Admin Instructor Management', () => {
  it('POST /admin/instructors creates an instructor', async () => {
    const token = await loginUser(agent, 'admin@test.com', adminData.password);

    const res = await agent.post('/api/v1/admin/instructors')
      .set('Authorization', `Bearer ${token}`)
      .send({
        first_name: 'New',
        last_name: 'Coach',
        display_name: 'Coach New',
        email: 'newcoach@test.com',
        password: 'CoachPass1#',
        access_level: 'instructor',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.first_name).toBe('New');
    expect(res.body.data.display_name).toBe('Coach New');
    expect(res.body.data.email).toBe('newcoach@test.com');

    // Verify user created with correct role
    const user = await db('user').where({ email: 'newcoach@test.com' }).first();
    expect(user.role).toBe('instructor');
    expect(user.email_verified).toBe(true);
  });

  it('rejects duplicate instructor email', async () => {
    await createInstructor(adminData.admin.id, { email: 'taken@test.com' });
    const token = await loginUser(agent, 'admin@test.com', adminData.password);

    const res = await agent.post('/api/v1/admin/instructors')
      .set('Authorization', `Bearer ${token}`)
      .send({
        first_name: 'Dupe',
        last_name: 'Coach',
        display_name: 'Coach Dupe',
        email: 'taken@test.com',
        password: 'CoachPass1#',
      });

    expect(res.status).toBe(422);
    expect(res.body.errors[0].code).toBe('EMAIL_ALREADY_EXISTS');
  });

  it('GET /admin/instructors lists all instructors', async () => {
    await createInstructor(adminData.admin.id, { email: 'i1@test.com', first_name: 'Sarah' });
    await createInstructor(adminData.admin.id, { email: 'i2@test.com', first_name: 'Mark' });
    const token = await loginUser(agent, 'admin@test.com', adminData.password);

    const res = await agent.get('/api/v1/admin/instructors')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2);
  });
});

describe('Admin Pupils', () => {
  it('GET /admin/pupils lists all children with parent info', async () => {
    const { parent } = await createParent({ email: 'pp@test.com', first_name: 'Emma' });
    await createChild(parent.id, levels[0].id, { first_name: 'Oliver' });
    await createChild(parent.id, levels[2].id, { first_name: 'Sophia' });

    const token = await loginUser(agent, 'admin@test.com', adminData.password);

    const res = await agent.get('/api/v1/admin/pupils')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2);
    expect(res.body.data[0].parent).toBeTruthy();
    expect(res.body.data[0].level).toBeTruthy();
  });

  it('filters pupils by level', async () => {
    const { parent } = await createParent({ email: 'filter@test.com' });
    await createChild(parent.id, levels[0].id, { first_name: 'Level1Kid' });
    await createChild(parent.id, levels[2].id, { first_name: 'Level3Kid' });

    const token = await loginUser(agent, 'admin@test.com', adminData.password);

    const res = await agent.get(`/api/v1/admin/pupils?level_id=${levels[0].id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].first_name).toBe('Level1Kid');
  });

  it('searches pupils by name', async () => {
    const { parent } = await createParent({ email: 'search@test.com' });
    await createChild(parent.id, levels[0].id, { first_name: 'Unique' });
    await createChild(parent.id, levels[0].id, { first_name: 'Common' });

    const token = await loginUser(agent, 'admin@test.com', adminData.password);

    const res = await agent.get('/api/v1/admin/pupils?search=Unique')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].first_name).toBe('Unique');
  });
});

describe('Health Check', () => {
  it('GET /health returns ok', async () => {
    const res = await agent.get('/health');
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('ok');
  });
});

describe('404 Handler', () => {
  it('returns structured 404 for unknown routes', async () => {
    const res = await agent.get('/api/v1/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.errors[0].code).toBe('NOT_FOUND');
  });
});
