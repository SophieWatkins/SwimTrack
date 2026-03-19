const request = require('supertest');
const {
  db, app, cleanDatabase, seedLevelsAndCriteria,
  createParent, createInstructor, createAdmin, createChild,
  createTerm, createClass, loginUser,
} = require('./setup');

let agent, levels, adminData, instructorData, term;

beforeAll(async () => {
  await db.migrate.latest();
  agent = request(app);
});

beforeEach(async () => {
  await cleanDatabase();
  levels = await seedLevelsAndCriteria();
  adminData = await createAdmin({ email: 'admin@test.com' });
  instructorData = await createInstructor(adminData.admin.id, { email: 'inst@test.com' });
  term = await createTerm(adminData.admin.id);
});

afterAll(async () => {
  await db.destroy();
});

describe('Terms', () => {
  it('GET /terms lists terms', async () => {
    const { password } = await createParent({ email: 'p@test.com' });
    const token = await loginUser(agent, 'p@test.com', password);

    const res = await agent.get('/api/v1/terms')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].block_payment_amount).toBe(60);
  });

  it('POST /terms creates a term (admin only)', async () => {
    const token = await loginUser(agent, 'admin@test.com', adminData.password);

    const start = new Date();
    start.setFullYear(start.getFullYear() + 1);
    const end = new Date(start);
    end.setDate(end.getDate() + 63);

    const bookingOpen = new Date();
    const paymentDeadline = new Date(start);
    paymentDeadline.setDate(paymentDeadline.getDate() - 3);

    const res = await agent.post('/api/v1/terms')
      .set('Authorization', `Bearer ${token}`)
      .send({
        term_name: 'Autumn 2026',
        start_date: start.toISOString().split('T')[0],
        end_date: end.toISOString().split('T')[0],
        booking_open_date: bookingOpen.toISOString().split('T')[0],
        payment_deadline: paymentDeadline.toISOString().split('T')[0],
        block_payment_amount: 65,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.term_name).toBe('Autumn 2026');
    expect(res.body.data.block_payment_amount).toBe(65);
  });

  it('rejects non-admin creating terms', async () => {
    const { password } = await createParent({ email: 'noterm@test.com' });
    const token = await loginUser(agent, 'noterm@test.com', password);

    const res = await agent.post('/api/v1/terms')
      .set('Authorization', `Bearer ${token}`)
      .send({ term_name: 'Nope' });

    expect(res.status).toBe(403);
  });
});

describe('Classes', () => {
  it('GET /classes lists classes with details', async () => {
    await createClass(levels[0].id, term.id, instructorData.instructor.id, adminData.admin.id);
    await createClass(levels[1].id, term.id, instructorData.instructor.id, adminData.admin.id, {
      day_of_week: 'wednesday', start_time: '16:00',
    });

    const { password } = await createParent({ email: 'cls@test.com' });
    const token = await loginUser(agent, 'cls@test.com', password);

    const res = await agent.get('/api/v1/classes')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2);
    expect(res.body.data[0].level).toBeTruthy();
    expect(res.body.data[0].instructor).toBeTruthy();
    expect(res.body.data[0].spaces_available).toBe(10);
  });

  it('GET /classes/:id/availability shows availability and waiting list', async () => {
    const cls = await createClass(levels[0].id, term.id, instructorData.instructor.id, adminData.admin.id);

    const { password } = await createParent({ email: 'avail@test.com' });
    const token = await loginUser(agent, 'avail@test.com', password);

    const res = await agent.get(`/api/v1/classes/${cls.id}/availability`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.max_capacity).toBe(10);
    expect(res.body.data.current_enrolment).toBe(0);
    expect(res.body.data.is_full).toBe(false);
    expect(res.body.data.waiting_list_count).toBe(0);
  });
});

describe('Slot Preferences & Enrolment', () => {
  it('submits preferences and allocates first choice', async () => {
    const cls1 = await createClass(levels[0].id, term.id, instructorData.instructor.id, adminData.admin.id, {
      day_of_week: 'saturday', start_time: '09:00',
    });
    const cls2 = await createClass(levels[0].id, term.id, instructorData.instructor.id, adminData.admin.id, {
      day_of_week: 'tuesday', start_time: '16:00',
    });
    // Need a 3rd class at same level
    const inst2 = await createInstructor(adminData.admin.id, { email: 'inst2@test.com' });
    const cls3 = await createClass(levels[0].id, term.id, inst2.instructor.id, adminData.admin.id, {
      day_of_week: 'wednesday', start_time: '16:00',
    });

    const { parent, password } = await createParent({ email: 'pref@test.com' });
    const child = await createChild(parent.id, levels[0].id);
    const token = await loginUser(agent, 'pref@test.com', password);

    const res = await agent.post('/api/v1/slot-preferences')
      .set('Authorization', `Bearer ${token}`)
      .send({
        child_id: child.id,
        term_id: term.id,
        first_choice_class_id: cls1.id,
        second_choice_class_id: cls2.id,
        third_choice_class_id: cls3.id,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.allocation_result).toBe('first_choice');
    expect(res.body.data.enrolment_created).toBe(true);
    expect(res.body.data.enrolment_id).toBeTruthy();

    // Verify enrolment was created
    const enrolment = await db('enrolment').where({ child_id: child.id, term_id: term.id }).first();
    expect(enrolment).toBeTruthy();
    expect(enrolment.class_id).toBe(cls1.id);

    // Verify assessment records were created (8 per level)
    const assessments = await db('assessment_record').where({ child_id: child.id, enrolment_id: enrolment.id });
    expect(assessments.length).toBe(8);
  });
});

describe('Enrolments', () => {
  it('GET /enrolments/:id returns enrolment details', async () => {
    const cls = await createClass(levels[0].id, term.id, instructorData.instructor.id, adminData.admin.id);
    const { parent, password } = await createParent({ email: 'enrol@test.com' });
    const child = await createChild(parent.id, levels[0].id);

    // Create enrolment directly
    const [enrolment] = await db('enrolment').insert({
      child_id: child.id,
      class_id: cls.id,
      term_id: term.id,
      level_id: levels[0].id,
      enrolment_status: 'confirmed',
    }).returning('*');

    const token = await loginUser(agent, 'enrol@test.com', password);
    const res = await agent.get(`/api/v1/enrolments/${enrolment.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.child_id).toBe(child.id);
  });
});
