const path = require('path');
const knex = require('knex');
const knexConfig = require('../src/config/knexfile');
const app = require('../src/app');

// Override relative migration/seed paths with absolute paths
const testConfig = {
  ...knexConfig.test,
  migrations: {
    directory: path.resolve(__dirname, '../db/migrations'),
  },
  seeds: {
    directory: path.resolve(__dirname, '../db/seeds'),
  },
};

const db = knex(testConfig);

const cleanDatabase = async () => {
  // Truncate in reverse dependency order
  const tables = [
    'audit_log', 'notification', 'child_badge', 'badge',
    'saved_card', 'payment', 'slot_preference', 'waiting_list',
    'level_up_request', 'mid_term_report', 'term_report',
    'assessment_record', 'lesson', 'enrolment', 'class', 'term',
    'child', 'assessment_criteria', 'instructor', 'admin',
    'parent', 'level', 'user',
  ];

  for (const table of tables) {
    await db.raw(`TRUNCATE TABLE "${table}" CASCADE`);
  }
};

const seedLevelsAndCriteria = async () => {
  const levels = [];
  const levelNames = ['Duckling', 'Turtle', 'Seahorse', 'Starfish', 'Dolphin', 'Shark', 'Swordfish', 'Orca'];
  for (let i = 1; i <= 8; i++) {
    const [level] = await db('level').insert({
      level_number: i,
      level_name: levelNames[i - 1],
      description: `Level ${i} description`,
      age_guidance_min: 3 + i,
      age_guidance_max: Math.min(4 + i, 11),
      is_final_level: i === 8,
    }).returning('*');
    levels.push(level);
  }

  // Insert 8 criteria per level
  for (const level of levels) {
    const criteria = [];
    for (let c = 1; c <= 8; c++) {
      criteria.push({
        level_id: level.id,
        criteria_number: c,
        criteria_name: `L${level.level_number} Criteria ${c}`,
        criteria_description: `Description for level ${level.level_number} criteria ${c}`,
        is_active: true,
      });
    }
    await db('assessment_criteria').insert(criteria);
  }

  return levels;
};

const seedBadges = async (levels) => {
  const badges = [];
  for (const level of levels) {
    const [badge] = await db('badge').insert({
      badge_type: 'level',
      badge_name: `Level ${level.level_number} Badge`,
      badge_description: `Badge for level ${level.level_number}`,
      badge_image_url: `/badges/level-${level.level_number}.png`,
      level_id: level.id,
      is_active: true,
    }).returning('*');
    badges.push(badge);
  }

  // Distance badges
  for (const dist of [25, 50, 100, 200]) {
    const [badge] = await db('badge').insert({
      badge_type: 'distance',
      badge_name: `${dist}m Badge`,
      badge_description: `${dist}m distance badge`,
      badge_image_url: `/badges/distance-${dist}m.png`,
      distance_metres: dist,
      is_active: true,
    }).returning('*');
    badges.push(badge);
  }

  return badges;
};

const createUser = async (overrides = {}) => {
  const bcrypt = require('bcryptjs');
  const password = overrides.password || 'TestPass1#';
  const hash = await bcrypt.hash(password, 4); // low rounds for speed

  // Only include columns that exist on the user table
  const userFields = {
    email: overrides.email || `test-${Date.now()}-${Math.random().toString(36).slice(2)}@test.com`,
    password_hash: hash,
    role: overrides.role || 'parent',
    account_status: overrides.account_status || 'active',
    email_verified: overrides.email_verified !== undefined ? overrides.email_verified : true,
    email_verified_at: overrides.email_verified === false ? null : (overrides.email_verified_at || new Date()),
  };

  const [user] = await db('user').insert(userFields).returning('*');
  return { user, password };
};

const createParent = async (overrides = {}) => {
  const { user, password } = await createUser({ role: 'parent', ...overrides });
  const [parent] = await db('parent').insert({
    user_id: user.id,
    first_name: overrides.first_name || 'Test',
    last_name: overrides.last_name || 'Parent',
    phone_number: overrides.phone_number || '07700900000',
  }).returning('*');
  return { user, parent, password };
};

const createInstructor = async (adminId, overrides = {}) => {
  const { user, password } = await createUser({
    role: overrides.access_level === 'senior_instructor' ? 'senior_instructor' : 'instructor',
    ...overrides,
  });
  const [instructor] = await db('instructor').insert({
    user_id: user.id,
    first_name: overrides.first_name || 'Test',
    last_name: overrides.last_name || 'Instructor',
    display_name: overrides.display_name || 'Coach Test',
    access_level: overrides.access_level || 'instructor',
    created_by_admin_id: adminId,
  }).returning('*');
  return { user, instructor, password };
};

const createAdmin = async (overrides = {}) => {
  const { user, password } = await createUser({ role: 'admin', ...overrides });
  const [admin] = await db('admin').insert({
    user_id: user.id,
    first_name: overrides.first_name || 'Test',
    last_name: overrides.last_name || 'Admin',
  }).returning('*');
  return { user, admin, password };
};

const loginUser = async (request, email, password) => {
  const res = await request.post('/api/v1/auth/login')
    .send({ email, password });
  return res.body.data.access_token;
};

const createTerm = async (adminId) => {
  const start = new Date();
  start.setDate(start.getDate() + 14);
  const end = new Date(start);
  end.setDate(end.getDate() + 63);
  const bookingOpen = new Date();
  bookingOpen.setDate(bookingOpen.getDate() - 7);
  const paymentDeadline = new Date(start);
  paymentDeadline.setDate(paymentDeadline.getDate() - 3);

  const [term] = await db('term').insert({
    term_name: `Test Term ${Date.now()}`,
    start_date: start,
    end_date: end,
    number_of_lessons: 10,
    booking_open_date: bookingOpen,
    payment_deadline: paymentDeadline,
    block_payment_amount: 6000,
    status: 'upcoming',
    is_current: true,
    created_by_admin_id: adminId,
  }).returning('*');

  return term;
};

const createClass = async (levelId, termId, instructorId, adminId, overrides = {}) => {
  const [cls] = await db('class').insert({
    level_id: levelId,
    term_id: termId,
    instructor_id: instructorId,
    day_of_week: overrides.day_of_week || 'saturday',
    start_time: overrides.start_time || '09:00',
    duration_minutes: 30,
    max_capacity: overrides.max_capacity || 10,
    current_enrolment: 0,
    status: 'active',
    created_by_admin_id: adminId,
  }).returning('*');
  return cls;
};

const createChild = async (parentId, levelId, overrides = {}) => {
  const [child] = await db('child').insert({
    parent_id: parentId,
    first_name: overrides.first_name || 'Test',
    last_name: overrides.last_name || 'Child',
    date_of_birth: overrides.date_of_birth || '2019-06-15',
    current_level_id: levelId,
    status: 'active',
  }).returning('*');
  return child;
};

module.exports = {
  db,
  app,
  cleanDatabase,
  seedLevelsAndCriteria,
  seedBadges,
  createUser,
  createParent,
  createInstructor,
  createAdmin,
  loginUser,
  createTerm,
  createClass,
  createChild,
};
