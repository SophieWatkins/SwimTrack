const db = require('../config/database');
const AppError = require('../utils/AppError');
const { CRITERIA_PER_LEVEL, LEVEL_UP_REQUEST_EXPIRY_DAYS, TOTAL_LEVELS } = require('../utils/constants');
const assessmentService = require('./assessmentService');
const notificationService = require('./notificationService');

const createLevelUpRequest = async (instructorId, data) => {
  const { child_id, enrolment_id, instructor_note } = data;

  const child = await db('child')
    .join('level', 'child.current_level_id', 'level.id')
    .where('child.id', child_id)
    .select('child.*', 'level.level_number', 'level.level_name')
    .first();

  if (!child) throw new AppError('Child not found.', 404, 'NOT_FOUND');

  if (child.level_number >= TOTAL_LEVELS) {
    throw new AppError('This child is already at the maximum level.', 422, 'MAX_LEVEL_REACHED');
  }

  // All 8 criteria must be achieved
  const achievedCount = await assessmentService.getAchievedCount(child_id, enrolment_id);
  if (achievedCount < CRITERIA_PER_LEVEL) {
    throw new AppError(
      `All ${CRITERIA_PER_LEVEL} assessment criteria must be achieved before requesting a level up. Currently ${achievedCount} achieved.`,
      422,
      'CRITERIA_NOT_MET'
    );
  }

  // Check for pending request
  const pending = await db('level_up_request')
    .where({ child_id, status: 'pending' })
    .first();
  if (pending) {
    throw new AppError('There is already a pending level-up request for this child.', 409, 'REQUEST_EXISTS');
  }

  const nextLevel = await db('level')
    .where({ level_number: child.level_number + 1 })
    .first();

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + LEVEL_UP_REQUEST_EXPIRY_DAYS);

  const [request] = await db('level_up_request')
    .insert({
      child_id,
      enrolment_id,
      requested_by_instructor_id: instructorId,
      from_level_id: child.current_level_id,
      to_level_id: nextLevel.id,
      instructor_note: instructor_note || null,
      status: 'pending',
      expires_at: expiresAt,
    })
    .returning('*');

  // Notify parent
  const parent = await db('parent').where({ id: child.parent_id }).first();
  await notificationService.createNotification({
    recipientType: 'parent',
    recipientId: parent.id,
    notificationCode: 'N-025',
    title: `Level-up recommendation for ${child.first_name}`,
    body: `${child.first_name}'s instructor recommends moving from Level ${child.level_number} to Level ${child.level_number + 1}.`,
    relatedEntityType: 'LEVEL_UP_REQUEST',
    relatedEntityId: request.id,
  });

  return {
    level_up_request_id: request.id,
    child_id,
    child_name: `${child.first_name} ${child.last_name}`,
    from_level: { level_number: child.level_number, level_name: child.level_name },
    to_level: { level_number: nextLevel.level_number, level_name: nextLevel.level_name },
    instructor_note: request.instructor_note,
    status: request.status,
    expires_at: request.expires_at,
    created_at: request.created_at,
  };
};

const respondToLevelUpRequest = async (requestId, parentId, response) => {
  const request = await db('level_up_request')
    .join('child', 'level_up_request.child_id', 'child.id')
    .join('level as from_level', 'level_up_request.from_level_id', 'from_level.id')
    .join('level as to_level', 'level_up_request.to_level_id', 'to_level.id')
    .where('level_up_request.id', requestId)
    .select(
      'level_up_request.*',
      'child.parent_id',
      'child.first_name',
      'child.last_name',
      'from_level.level_number as from_level_number',
      'to_level.level_number as to_level_number'
    )
    .first();

  if (!request) throw new AppError('Level-up request not found.', 404, 'NOT_FOUND');

  const parent = await db('parent').where({ id: parentId }).first();
  if (request.parent_id !== parent.id) {
    throw new AppError('Forbidden.', 403, 'FORBIDDEN');
  }

  if (request.status !== 'pending') {
    throw new AppError('This request is no longer pending.', 422, 'REQUEST_NOT_PENDING');
  }

  if (new Date(request.expires_at) < new Date()) {
    await db('level_up_request').where({ id: requestId }).update({ status: 'expired' });
    throw new AppError('This level-up request has expired.', 422, 'REQUEST_EXPIRED');
  }

  const now = new Date();
  const status = response === 'accepted' ? 'accepted' : 'deferred';

  await db('level_up_request').where({ id: requestId }).update({
    status,
    parent_response_at: now,
    updated_at: now,
  });

  if (status === 'accepted') {
    // Move child to next level
    await db('child').where({ id: request.child_id }).update({
      current_level_id: request.to_level_id,
      updated_at: now,
    });
  }

  return {
    level_up_request_id: requestId,
    child_name: `${request.first_name} ${request.last_name}`,
    status,
    from_level_number: request.from_level_number,
    to_level_number: request.to_level_number,
    parent_response_at: now,
  };
};

const getLevelUpRequests = async (childId) => {
  const requests = await db('level_up_request')
    .join('level as from_level', 'level_up_request.from_level_id', 'from_level.id')
    .join('level as to_level', 'level_up_request.to_level_id', 'to_level.id')
    .join('instructor', 'level_up_request.requested_by_instructor_id', 'instructor.id')
    .where('level_up_request.child_id', childId)
    .select(
      'level_up_request.*',
      'from_level.level_number as from_level_number',
      'from_level.level_name as from_level_name',
      'to_level.level_number as to_level_number',
      'to_level.level_name as to_level_name',
      'instructor.display_name as instructor_name'
    )
    .orderBy('level_up_request.created_at', 'desc');

  return requests.map((r) => ({
    level_up_request_id: r.id,
    from_level: { level_number: r.from_level_number, level_name: r.from_level_name },
    to_level: { level_number: r.to_level_number, level_name: r.to_level_name },
    instructor_name: r.instructor_name,
    instructor_note: r.instructor_note,
    status: r.status,
    expires_at: r.expires_at,
    parent_response_at: r.parent_response_at,
    created_at: r.created_at,
  }));
};

module.exports = {
  createLevelUpRequest,
  respondToLevelUpRequest,
  getLevelUpRequests,
};
