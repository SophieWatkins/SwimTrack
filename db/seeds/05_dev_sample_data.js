const bcrypt = require('bcryptjs');

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function (knex) {
  // Only run in development
  if (process.env.NODE_ENV === 'production') return;

  const password_hash = await bcrypt.hash('Password1!', 12);
  const levels = await knex('level').orderBy('level_number', 'asc');
  const level1 = levels.find((l) => l.level_number === 1);
  const level2 = levels.find((l) => l.level_number === 2);
  const level3 = levels.find((l) => l.level_number === 3);

  // Create instructor user
  const [instructorUser] = await knex('user')
    .insert({
      email: 'instructor@swimtrack.dev',
      password_hash,
      role: 'instructor',
      account_status: 'active',
      email_verified: true,
      email_verified_at: new Date(),
    })
    .returning('*');

  const admin = await knex('admin').first();

  const [instructor] = await knex('instructor')
    .insert({
      user_id: instructorUser.id,
      first_name: 'Sarah',
      last_name: 'Johnson',
      display_name: 'Coach Sarah',
      access_level: 'instructor',
      created_by_admin_id: admin.id,
    })
    .returning('*');

  // Create senior instructor
  const [seniorUser] = await knex('user')
    .insert({
      email: 'senior@swimtrack.dev',
      password_hash,
      role: 'senior_instructor',
      account_status: 'active',
      email_verified: true,
      email_verified_at: new Date(),
    })
    .returning('*');

  const [seniorInstructor] = await knex('instructor')
    .insert({
      user_id: seniorUser.id,
      first_name: 'Mark',
      last_name: 'Davies',
      display_name: 'Coach Mark',
      access_level: 'senior_instructor',
      created_by_admin_id: admin.id,
    })
    .returning('*');

  // Create parent user
  const [parentUser] = await knex('user')
    .insert({
      email: 'parent@swimtrack.dev',
      password_hash,
      role: 'parent',
      account_status: 'active',
      email_verified: true,
      email_verified_at: new Date(),
    })
    .returning('*');

  const [parent] = await knex('parent')
    .insert({
      user_id: parentUser.id,
      first_name: 'Emma',
      last_name: 'Wilson',
      phone_number: '07700900123',
    })
    .returning('*');

  // Create second parent
  const [parentUser2] = await knex('user')
    .insert({
      email: 'parent2@swimtrack.dev',
      password_hash,
      role: 'parent',
      account_status: 'active',
      email_verified: true,
      email_verified_at: new Date(),
    })
    .returning('*');

  const [parent2] = await knex('parent')
    .insert({
      user_id: parentUser2.id,
      first_name: 'James',
      last_name: 'Taylor',
      phone_number: '07700900456',
    })
    .returning('*');

  // Create children
  const [child1] = await knex('child')
    .insert({
      parent_id: parent.id,
      first_name: 'Oliver',
      last_name: 'Wilson',
      date_of_birth: '2019-03-15',
      current_level_id: level1.id,
      status: 'active',
    })
    .returning('*');

  const [child2] = await knex('child')
    .insert({
      parent_id: parent.id,
      first_name: 'Sophia',
      last_name: 'Wilson',
      date_of_birth: '2017-08-22',
      current_level_id: level3.id,
      status: 'active',
    })
    .returning('*');

  const [child3] = await knex('child')
    .insert({
      parent_id: parent2.id,
      first_name: 'Liam',
      last_name: 'Taylor',
      date_of_birth: '2018-11-10',
      current_level_id: level2.id,
      status: 'active',
    })
    .returning('*');

  // Create a term
  const startDate = new Date();
  startDate.setDate(startDate.getDate() + 14);
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 9 * 7);
  const bookingOpen = new Date();
  bookingOpen.setDate(bookingOpen.getDate() - 7);
  const paymentDeadline = new Date(startDate);
  paymentDeadline.setDate(paymentDeadline.getDate() - 3);

  const [term] = await knex('term')
    .insert({
      term_name: 'Spring 2026',
      start_date: startDate,
      end_date: endDate,
      number_of_lessons: 10,
      booking_open_date: bookingOpen,
      payment_deadline: paymentDeadline,
      block_payment_amount: 6000,
      status: 'upcoming',
      is_current: true,
      created_by_admin_id: admin.id,
    })
    .returning('*');

  // Create classes
  const [class1] = await knex('class')
    .insert({
      level_id: level1.id,
      term_id: term.id,
      instructor_id: instructor.id,
      day_of_week: 'saturday',
      start_time: '09:00',
      duration_minutes: 30,
      max_capacity: 10,
      current_enrolment: 0,
      status: 'active',
      created_by_admin_id: admin.id,
    })
    .returning('*');

  const [class2] = await knex('class')
    .insert({
      level_id: level2.id,
      term_id: term.id,
      instructor_id: instructor.id,
      day_of_week: 'saturday',
      start_time: '09:30',
      duration_minutes: 30,
      max_capacity: 10,
      current_enrolment: 0,
      status: 'active',
      created_by_admin_id: admin.id,
    })
    .returning('*');

  const [class3] = await knex('class')
    .insert({
      level_id: level3.id,
      term_id: term.id,
      instructor_id: seniorInstructor.id,
      day_of_week: 'wednesday',
      start_time: '16:00',
      duration_minutes: 30,
      max_capacity: 10,
      current_enrolment: 0,
      status: 'active',
      created_by_admin_id: admin.id,
    })
    .returning('*');

  const [class4] = await knex('class')
    .insert({
      level_id: level1.id,
      term_id: term.id,
      instructor_id: seniorInstructor.id,
      day_of_week: 'tuesday',
      start_time: '16:00',
      duration_minutes: 30,
      max_capacity: 10,
      current_enrolment: 0,
      status: 'active',
      created_by_admin_id: admin.id,
    })
    .returning('*');
};
