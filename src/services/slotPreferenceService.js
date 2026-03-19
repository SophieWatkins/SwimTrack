const db = require('../config/database');
const AppError = require('../utils/AppError');
const enrolmentService = require('./enrolmentService');
const notificationService = require('./notificationService');

const submitPreferences = async (parentId, data) => {
  const { child_id, term_id, first_choice_class_id, second_choice_class_id, third_choice_class_id } = data;

  // Validate all three choices are different
  const choices = [first_choice_class_id, second_choice_class_id, third_choice_class_id];
  if (new Set(choices).size !== 3) {
    throw new AppError('All three time slot choices must be different.', 422, 'DUPLICATE_CHOICES');
  }

  // Validate child belongs to parent
  const parent = await db('parent').where({ id: parentId }).first();
  const child = await db('child').where({ id: child_id, parent_id: parentId }).first();
  if (!child) {
    throw new AppError('Child not found.', 404, 'NOT_FOUND');
  }

  // Validate classes are for correct level
  for (const classId of choices) {
    const cls = await db('class').where({ id: classId }).first();
    if (!cls) throw new AppError(`Class ${classId} not found.`, 404, 'NOT_FOUND');
    if (cls.level_id !== child.current_level_id) {
      throw new AppError('All class choices must be for the child\'s current level.', 422, 'WRONG_LEVEL');
    }
  }

  // Check for existing preferences
  const existing = await db('slot_preference')
    .where({ child_id, term_id })
    .first();
  if (existing) {
    throw new AppError('Slot preferences have already been submitted for this child and term.', 409, 'PREFERENCES_EXIST');
  }

  // Try to allocate in preference order
  let allocationResult = 'waiting_list';
  let allocatedClassId = null;

  for (let i = 0; i < choices.length; i++) {
    const cls = await db('class').where({ id: choices[i] }).first();
    if (cls.current_enrolment < cls.max_capacity) {
      allocationResult = ['first_choice', 'second_choice', 'third_choice'][i];
      allocatedClassId = choices[i];
      break;
    }
  }

  const [pref] = await db('slot_preference')
    .insert({
      child_id,
      parent_id: parentId,
      term_id,
      first_choice_class_id,
      second_choice_class_id,
      third_choice_class_id,
      allocation_result: allocationResult,
      allocated_class_id: allocatedClassId,
      allocated_at: allocatedClassId ? new Date() : null,
    })
    .returning('*');

  let enrolmentId = null;
  let waitingListEntry = null;

  if (allocatedClassId) {
    // Create enrolment
    const enrolment = await enrolmentService.createEnrolment(child_id, allocatedClassId, term_id);
    enrolmentId = enrolment.enrolment_id;

    const cls = await db('class')
      .join('term', 'class.term_id', 'term.id')
      .where('class.id', allocatedClassId)
      .select('class.*', 'term.term_name', 'term.payment_deadline')
      .first();

    await notificationService.createNotification({
      recipientType: 'parent',
      recipientId: parentId,
      notificationCode: 'N-020',
      title: `${child.first_name} has been allocated a class`,
      body: `${child.first_name} has been allocated the ${cls.day_of_week} ${cls.start_time} class.`,
      relatedEntityType: 'ENROLMENT',
      relatedEntityId: enrolmentId,
    });

    const term = await db('term').where({ id: term_id }).first();

    return {
      slot_preference_id: pref.id,
      child_id,
      child_name: `${child.first_name} ${child.last_name}`,
      term: { term_name: term.term_name, start_date: term.start_date },
      allocation_result: allocationResult,
      allocated_class: {
        class_id: allocatedClassId,
        day_of_week: cls.day_of_week,
        start_time: cls.start_time,
      },
      enrolment_created: true,
      enrolment_id: enrolmentId,
      allocated_at: pref.allocated_at,
    };
  } else {
    // Add to waiting list for first choice
    const maxPosition = await db('waiting_list')
      .where({ class_id: first_choice_class_id, term_id })
      .max('position as max')
      .first();

    const [wl] = await db('waiting_list')
      .insert({
        child_id,
        class_id: first_choice_class_id,
        term_id,
        preference_rank: 1,
        position: (maxPosition.max || 0) + 1,
        status: 'waiting',
      })
      .returning('*');

    await notificationService.createNotification({
      recipientType: 'parent',
      recipientId: parentId,
      notificationCode: 'N-021',
      title: `${child.first_name} is on the waiting list`,
      body: `All 3 of your preferred time slots are currently full. ${child.first_name} has been placed on the waiting list.`,
      relatedEntityType: 'WAITING_LIST',
      relatedEntityId: wl.id,
    });

    return {
      slot_preference_id: pref.id,
      child_id,
      child_name: `${child.first_name} ${child.last_name}`,
      allocation_result: 'waiting_list',
      waiting_list: {
        waiting_list_id: wl.id,
        class_id: first_choice_class_id,
        position: wl.position,
        status: 'waiting',
      },
    };
  }
};

module.exports = { submitPreferences };
