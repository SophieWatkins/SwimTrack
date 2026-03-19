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

describe('Parent Profile', () => {
  it('GET /parents/me returns parent profile', async () => {
    const { password } = await createParent({ email: 'parent@test.com', first_name: 'Emma' });
    const token = await loginUser(agent, 'parent@test.com', password);

    const res = await agent.get('/api/v1/parents/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.first_name).toBe('Emma');
    expect(res.body.data.email).toBe('parent@test.com');
  });

  it('PUT /parents/me updates parent profile', async () => {
    const { password } = await createParent({ email: 'update@test.com' });
    const token = await loginUser(agent, 'update@test.com', password);

    const res = await agent.put('/api/v1/parents/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ phone_number: '07700999999' });

    expect(res.status).toBe(200);
    expect(res.body.data.phone_number).toBe('07700999999');
  });
});

describe('Children CRUD', () => {
  it('POST /parents/me/children creates a child', async () => {
    const { password } = await createParent({ email: 'addchild@test.com' });
    const token = await loginUser(agent, 'addchild@test.com', password);

    const res = await agent.post('/api/v1/parents/me/children')
      .set('Authorization', `Bearer ${token}`)
      .send({
        first_name: 'Oliver',
        last_name: 'Smith',
        date_of_birth: '2019-05-10',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.first_name).toBe('Oliver');
    expect(res.body.data.status).toBe('pending_assignment');
  });

  it('GET /parents/me/children lists children', async () => {
    const { parent, password } = await createParent({ email: 'listchild@test.com' });
    await createChild(parent.id, levels[0].id, { first_name: 'Alice' });
    await createChild(parent.id, levels[1].id, { first_name: 'Bob' });
    const token = await loginUser(agent, 'listchild@test.com', password);

    const res = await agent.get('/api/v1/parents/me/children')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2);
    expect(res.body.meta.total).toBe(2);
  });

  it('GET /children/:id returns child details', async () => {
    const { parent, password } = await createParent({ email: 'getchild@test.com' });
    const child = await createChild(parent.id, levels[2].id, { first_name: 'Charlie' });
    const token = await loginUser(agent, 'getchild@test.com', password);

    const res = await agent.get(`/api/v1/children/${child.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.first_name).toBe('Charlie');
    expect(res.body.data.current_level.level_number).toBe(3);
  });

  it('enforces max 6 children per parent', async () => {
    const { parent, password } = await createParent({ email: 'maxchild@test.com' });
    // Create 6 children directly
    for (let i = 0; i < 6; i++) {
      await createChild(parent.id, levels[0].id, { first_name: `Child${i}` });
    }
    const token = await loginUser(agent, 'maxchild@test.com', password);

    const res = await agent.post('/api/v1/parents/me/children')
      .set('Authorization', `Bearer ${token}`)
      .send({
        first_name: 'Seventh',
        last_name: 'Child',
        date_of_birth: '2019-01-01',
      });

    expect(res.status).toBe(422);
    expect(res.body.errors[0].code).toBe('MAXIMUM_CHILDREN_REACHED');
  });

  it('rejects child outside age range 4-11', async () => {
    const { password } = await createParent({ email: 'badage@test.com' });
    const token = await loginUser(agent, 'badage@test.com', password);

    // Too young (born 2 years ago)
    const tooYoung = new Date();
    tooYoung.setFullYear(tooYoung.getFullYear() - 2);

    const res = await agent.post('/api/v1/parents/me/children')
      .set('Authorization', `Bearer ${token}`)
      .send({
        first_name: 'Baby',
        last_name: 'Smith',
        date_of_birth: tooYoung.toISOString().split('T')[0],
      });

    expect(res.status).toBe(422);
  });

  it('DELETE /children/:id deactivates a child', async () => {
    const { parent, password } = await createParent({ email: 'delchild@test.com' });
    const child = await createChild(parent.id, levels[0].id);
    const token = await loginUser(agent, 'delchild@test.com', password);

    const res = await agent.delete(`/api/v1/children/${child.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);

    const updated = await db('child').where({ id: child.id }).first();
    expect(updated.status).toBe('deactivated');
  });
});

describe('Role-based access', () => {
  it('instructor cannot access parent routes', async () => {
    const { password } = await createInstructor(adminData.admin.id, { email: 'inst@test.com' });
    const token = await loginUser(agent, 'inst@test.com', password);

    const res = await agent.get('/api/v1/parents/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
  });

  it('parent cannot access admin routes', async () => {
    const { password } = await createParent({ email: 'noadmin@test.com' });
    const token = await loginUser(agent, 'noadmin@test.com', password);

    const res = await agent.get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
  });
});
