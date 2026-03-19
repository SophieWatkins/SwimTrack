const db = require('../config/database');
const AppError = require('../utils/AppError');
const { MAX_CHILDREN_PER_PARENT, MIN_CHILD_AGE, MAX_CHILD_AGE } = require('../utils/constants');

const calculateAge = (dob) => {
  const today = new Date();
  const birthDate = new Date(dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

const getChildrenForParent = async (parentId) => {
  const children = await db('child')
    .leftJoin('level', 'child.current_level_id', 'level.id')
    .where('child.parent_id', parentId)
    .where('child.status', '!=', 'deactivated')
    .select(
      'child.*',
      'level.level_number',
      'level.level_name',
      'level.id as level_id'
    )
    .orderBy('child.created_at', 'asc');

  const result = [];
  for (const child of children) {
    // Get current enrolment
    const enrolment = await db('enrolment')
      .join('class', 'enrolment.class_id', 'class.id')
      .join('term', 'enrolment.term_id', 'term.id')
      .where('enrolment.child_id', child.id)
      .whereIn('enrolment.enrolment_status', ['confirmed', 'pending_payment'])
      .select(
        'enrolment.id as enrolment_id',
        'enrolment.enrolment_status',
        'class.day_of_week',
        'class.start_time',
        'term.term_name',
        'enrolment.level_id'
      )
      .first();

    result.push({
      child_id: child.id,
      first_name: child.first_name,
      last_name: child.last_name,
      date_of_birth: child.date_of_birth,
      age: calculateAge(child.date_of_birth),
      photo_url: child.photo_url,
      current_level: child.level_id
        ? {
            level_id: child.level_id,
            level_number: child.level_number,
            level_name: child.level_name,
          }
        : null,
      status: child.status,
      current_enrolment: enrolment
        ? {
            enrolment_id: enrolment.enrolment_id,
            class: {
              day_of_week: enrolment.day_of_week,
              start_time: enrolment.start_time,
            },
            term: { term_name: enrolment.term_name },
            payment_status: enrolment.enrolment_status === 'confirmed' ? 'completed' : 'pending',
          }
        : null,
    });
  }

  return result;
};

const getChild = async (childId) => {
  const child = await db('child')
    .leftJoin('level', 'child.current_level_id', 'level.id')
    .where('child.id', childId)
    .select(
      'child.*',
      'level.level_number',
      'level.level_name',
      'level.description as level_description',
      'level.id as level_id'
    )
    .first();

  if (!child) return null;

  // Get current enrolment with class and term details
  const enrolment = await db('enrolment')
    .join('class', 'enrolment.class_id', 'class.id')
    .join('term', 'enrolment.term_id', 'term.id')
    .leftJoin('instructor', 'class.instructor_id', 'instructor.id')
    .where('enrolment.child_id', childId)
    .whereIn('enrolment.enrolment_status', ['confirmed', 'pending_payment'])
    .select(
      'enrolment.id as enrolment_id',
      'enrolment.enrolment_status',
      'class.id as class_id',
      'class.day_of_week',
      'class.start_time',
      'class.duration_minutes',
      'instructor.display_name',
      'term.id as term_id',
      'term.term_name',
      'term.start_date',
      'term.end_date',
      'term.number_of_lessons'
    )
    .first();

  // Count current lesson number
  let currentLessonNumber = null;
  if (enrolment) {
    const lessonCount = await db('lesson')
      .where({ class_id: enrolment.class_id, term_id: enrolment.term_id })
      .where('status', 'submitted')
      .count('* as count')
      .first();
    currentLessonNumber = parseInt(lessonCount.count) || 0;
  }

  return {
    child_id: child.id,
    first_name: child.first_name,
    last_name: child.last_name,
    date_of_birth: child.date_of_birth,
    age: calculateAge(child.date_of_birth),
    photo_url: child.photo_url,
    current_level: child.level_id
      ? {
          level_id: child.level_id,
          level_number: child.level_number,
          level_name: child.level_name,
          description: child.level_description,
        }
      : null,
    status: child.status,
    age_alert_triggered: child.age_alert_triggered,
    current_enrolment: enrolment
      ? {
          enrolment_id: enrolment.enrolment_id,
          enrolment_status: enrolment.enrolment_status,
          class: {
            class_id: enrolment.class_id,
            day_of_week: enrolment.day_of_week,
            start_time: enrolment.start_time,
            duration_minutes: enrolment.duration_minutes,
            instructor: { display_name: enrolment.display_name },
          },
          term: {
            term_id: enrolment.term_id,
            term_name: enrolment.term_name,
            start_date: enrolment.start_date,
            end_date: enrolment.end_date,
            current_lesson_number: currentLessonNumber,
            total_lessons: enrolment.number_of_lessons,
          },
          payment_status: enrolment.enrolment_status === 'confirmed' ? 'completed' : 'pending',
        }
      : null,
    created_at: child.created_at,
    updated_at: child.updated_at,
  };
};

const createChild = async (parentId, data) => {
  // Check max children
  const count = await db('child')
    .where({ parent_id: parentId })
    .where('status', '!=', 'deactivated')
    .count('* as count')
    .first();

  if (parseInt(count.count) >= MAX_CHILDREN_PER_PARENT) {
    throw new AppError(
      `You have reached the maximum of ${MAX_CHILDREN_PER_PARENT} children per account.`,
      422,
      'MAXIMUM_CHILDREN_REACHED'
    );
  }

  // Validate age
  const age = calculateAge(data.date_of_birth);
  if (age < MIN_CHILD_AGE) {
    throw new AppError(
      'Children must be at least 4 years old to join the programme.',
      422,
      'CHILD_TOO_YOUNG',
      'date_of_birth'
    );
  }
  if (age > MAX_CHILD_AGE) {
    throw new AppError(
      'Children must be aged 11 or under to join the programme.',
      422,
      'CHILD_TOO_OLD',
      'date_of_birth'
    );
  }

  // Default to Level 1
  const level1 = await db('level').where({ level_number: 1 }).first();

  const [child] = await db('child')
    .insert({
      parent_id: parentId,
      first_name: data.first_name,
      last_name: data.last_name,
      date_of_birth: data.date_of_birth,
      current_level_id: level1 ? level1.id : null,
      status: 'pending_assignment',
    })
    .returning('*');

  return {
    child_id: child.id,
    first_name: child.first_name,
    last_name: child.last_name,
    date_of_birth: child.date_of_birth,
    age: calculateAge(child.date_of_birth),
    photo_url: child.photo_url,
    status: child.status,
    created_at: child.created_at,
  };
};

const updateChild = async (childId, data) => {
  await db('child').where({ id: childId }).update({
    ...data,
    updated_at: new Date(),
  });
  return getChild(childId);
};

const deactivateChild = async (childId) => {
  await db('child').where({ id: childId }).update({
    status: 'deactivated',
    updated_at: new Date(),
  });
};

module.exports = {
  getChildrenForParent,
  getChild,
  createChild,
  updateChild,
  deactivateChild,
  calculateAge,
};
