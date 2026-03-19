const db = require('../config/database');
const AppError = require('../utils/AppError');
const assessmentService = require('./assessmentService');

const createEnrolment = async (childId, classId, termId) => {
  // Check child doesn't already have an active enrolment for this term
  const existing = await db('enrolment')
    .where({ child_id: childId, term_id: termId })
    .whereIn('enrolment_status', ['confirmed', 'pending_payment'])
    .first();

  if (existing) {
    throw new AppError(
      'This child already has an active enrolment for this term.',
      409,
      'ENROLMENT_EXISTS'
    );
  }

  // Check class capacity
  const cls = await db('class').where({ id: classId }).first();
  if (!cls) throw new AppError('Class not found.', 404, 'NOT_FOUND');

  if (cls.current_enrolment >= cls.max_capacity) {
    throw new AppError('This class is full.', 422, 'CLASS_FULL');
  }

  const child = await db('child').where({ id: childId }).first();

  const [enrolment] = await db('enrolment')
    .insert({
      child_id: childId,
      class_id: classId,
      term_id: termId,
      level_id: child.current_level_id,
      enrolment_status: 'pending_payment',
    })
    .returning('*');

  // Increment class enrolment
  await db('class')
    .where({ id: classId })
    .increment('current_enrolment', 1);

  // Update class status if now full
  if (cls.current_enrolment + 1 >= cls.max_capacity) {
    await db('class').where({ id: classId }).update({ status: 'full' });
  }

  // Create assessment records
  await assessmentService.createAssessmentRecordsForEnrolment(
    enrolment.id,
    childId,
    child.current_level_id
  );

  return {
    enrolment_id: enrolment.id,
    child_id: childId,
    class_id: classId,
    term_id: termId,
    level_id: enrolment.level_id,
    enrolment_status: enrolment.enrolment_status,
    enrolled_at: enrolment.enrolled_at,
  };
};

const getEnrolment = async (enrolmentId) => {
  const enrolment = await db('enrolment')
    .join('child', 'enrolment.child_id', 'child.id')
    .join('class', 'enrolment.class_id', 'class.id')
    .join('term', 'enrolment.term_id', 'term.id')
    .join('level', 'enrolment.level_id', 'level.id')
    .leftJoin('instructor', 'class.instructor_id', 'instructor.id')
    .where('enrolment.id', enrolmentId)
    .select(
      'enrolment.*',
      'child.first_name',
      'child.last_name',
      'class.day_of_week',
      'class.start_time',
      'term.term_name',
      'level.level_number',
      'level.level_name',
      'instructor.display_name'
    )
    .first();

  if (!enrolment) throw new AppError('Enrolment not found.', 404, 'NOT_FOUND');
  return enrolment;
};

const cancelEnrolment = async (enrolmentId) => {
  const enrolment = await db('enrolment').where({ id: enrolmentId }).first();
  if (!enrolment) throw new AppError('Enrolment not found.', 404, 'NOT_FOUND');

  await db('enrolment').where({ id: enrolmentId }).update({
    enrolment_status: 'cancelled',
    updated_at: new Date(),
  });

  await db('class').where({ id: enrolment.class_id }).decrement('current_enrolment', 1);

  // Check if class should be reopened
  const cls = await db('class').where({ id: enrolment.class_id }).first();
  if (cls.status === 'full' && cls.current_enrolment < cls.max_capacity) {
    await db('class').where({ id: enrolment.class_id }).update({ status: 'active' });
  }
};

module.exports = { createEnrolment, getEnrolment, cancelEnrolment };
