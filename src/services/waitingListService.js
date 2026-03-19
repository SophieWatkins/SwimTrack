const db = require('../config/database');
const AppError = require('../utils/AppError');
const { WAITING_LIST_ACCEPTANCE_DAYS } = require('../utils/constants');
const enrolmentService = require('./enrolmentService');
const notificationService = require('./notificationService');

const respondToOffer = async (waitingListId, parentId, response) => {
  const entry = await db('waiting_list')
    .join('child', 'waiting_list.child_id', 'child.id')
    .where('waiting_list.id', waitingListId)
    .select('waiting_list.*', 'child.parent_id', 'child.first_name', 'child.last_name')
    .first();

  if (!entry) throw new AppError('Waiting list entry not found.', 404, 'NOT_FOUND');

  const parent = await db('parent').where({ id: parentId }).first();
  if (entry.parent_id !== parent.id) {
    throw new AppError('Forbidden.', 403, 'FORBIDDEN');
  }

  if (entry.status !== 'offered') {
    throw new AppError('This offer is not in an active state.', 422, 'OFFER_NOT_ACTIVE');
  }

  if (entry.offer_expires_at && new Date(entry.offer_expires_at) < new Date()) {
    await db('waiting_list').where({ id: waitingListId }).update({ status: 'expired' });
    throw new AppError('This offer has expired.', 422, 'OFFER_EXPIRED');
  }

  const now = new Date();

  if (response === 'accepted') {
    await db('waiting_list').where({ id: waitingListId }).update({
      status: 'accepted',
      responded_at: now,
      updated_at: now,
    });

    const enrolment = await enrolmentService.createEnrolment(
      entry.child_id,
      entry.class_id,
      entry.term_id
    );

    const cls = await db('class').where({ id: entry.class_id }).first();

    return {
      waiting_list_id: waitingListId,
      status: 'accepted',
      child_name: `${entry.first_name} ${entry.last_name}`,
      allocated_class: {
        class_id: entry.class_id,
        day_of_week: cls.day_of_week,
        start_time: cls.start_time,
      },
      enrolment_id: enrolment.enrolment_id,
      responded_at: now,
    };
  } else {
    await db('waiting_list').where({ id: waitingListId }).update({
      status: 'declined',
      responded_at: now,
      updated_at: now,
    });

    // Offer to next in line
    await offerToNext(entry.class_id, entry.term_id);

    return {
      waiting_list_id: waitingListId,
      status: 'declined',
      responded_at: now,
    };
  }
};

const offerToNext = async (classId, termId) => {
  const next = await db('waiting_list')
    .where({ class_id: classId, term_id: termId, status: 'waiting' })
    .orderBy('position', 'asc')
    .first();

  if (!next) return;

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + WAITING_LIST_ACCEPTANCE_DAYS);

  await db('waiting_list').where({ id: next.id }).update({
    status: 'offered',
    offered_at: new Date(),
    offer_expires_at: expiresAt,
    updated_at: new Date(),
  });

  const child = await db('child').where({ id: next.child_id }).first();
  await notificationService.createNotification({
    recipientType: 'parent',
    recipientId: child.parent_id,
    notificationCode: 'N-022',
    title: `A space is available for ${child.first_name}!`,
    body: `A space has become available. You have ${WAITING_LIST_ACCEPTANCE_DAYS} days to accept.`,
    relatedEntityType: 'WAITING_LIST',
    relatedEntityId: next.id,
  });
};

const getWaitingList = async (classId, termId) => {
  const entries = await db('waiting_list')
    .join('child', 'waiting_list.child_id', 'child.id')
    .where({ 'waiting_list.class_id': classId })
    .modify((q) => { if (termId) q.where('waiting_list.term_id', termId); })
    .select(
      'waiting_list.*',
      'child.first_name',
      'child.last_name'
    )
    .orderBy('waiting_list.position', 'asc');

  return entries.map((e) => ({
    waiting_list_id: e.id,
    child_id: e.child_id,
    child_name: `${e.first_name} ${e.last_name}`,
    position: e.position,
    status: e.status,
    offered_at: e.offered_at,
    offer_expires_at: e.offer_expires_at,
    created_at: e.created_at,
  }));
};

module.exports = { respondToOffer, offerToNext, getWaitingList };
