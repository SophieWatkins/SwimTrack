const db = require('../config/database');
const AppError = require('../utils/AppError');
const { CRITERIA_PER_LEVEL } = require('../utils/constants');

const getChildAssessments = async (childId, enrolmentId) => {
  let query = db('assessment_record')
    .join('assessment_criteria', 'assessment_record.criteria_id', 'assessment_criteria.id')
    .join('enrolment', 'assessment_record.enrolment_id', 'enrolment.id')
    .join('level', 'assessment_criteria.level_id', 'level.id')
    .where('assessment_record.child_id', childId)
    .select(
      'assessment_record.*',
      'assessment_criteria.criteria_name',
      'assessment_criteria.criteria_description',
      'assessment_criteria.criteria_number',
      'level.level_number',
      'level.level_name'
    )
    .orderBy('assessment_criteria.criteria_number', 'asc');

  if (enrolmentId) {
    query = query.where('assessment_record.enrolment_id', enrolmentId);
  }

  const records = await query;

  return records.map((r) => ({
    assessment_record_id: r.id,
    criteria: {
      criteria_id: r.criteria_id,
      criteria_number: r.criteria_number,
      criteria_name: r.criteria_name,
      criteria_description: r.criteria_description,
    },
    level: {
      level_number: r.level_number,
      level_name: r.level_name,
    },
    status: r.status,
    achieved_in_lesson_number: r.achieved_in_lesson_number,
    achieved_at: r.achieved_at,
    notes: r.notes,
    notes_free_text: r.notes_free_text,
    enrolment_id: r.enrolment_id,
    last_updated_at: r.last_updated_at,
  }));
};

const updateAssessmentRecord = async (recordId, instructorId, data) => {
  const record = await db('assessment_record').where({ id: recordId }).first();
  if (!record) {
    throw new AppError('Assessment record not found.', 404, 'NOT_FOUND');
  }

  const updates = {
    status: data.status,
    notes: data.notes !== undefined ? data.notes : record.notes,
    notes_free_text: data.notes_free_text !== undefined ? data.notes_free_text : record.notes_free_text,
    marked_by_instructor_id: instructorId,
    last_updated_at: new Date(),
  };

  if (data.status === 'achieved') {
    updates.achieved_in_lesson_number = data.achieved_in_lesson_number;
    updates.achieved_at = new Date();
  } else {
    updates.achieved_in_lesson_number = null;
    updates.achieved_at = null;
  }

  await db('assessment_record').where({ id: recordId }).update(updates);

  const updated = await db('assessment_record')
    .join('assessment_criteria', 'assessment_record.criteria_id', 'assessment_criteria.id')
    .where('assessment_record.id', recordId)
    .select('assessment_record.*', 'assessment_criteria.criteria_name', 'assessment_criteria.criteria_number')
    .first();

  return {
    assessment_record_id: updated.id,
    criteria_name: updated.criteria_name,
    criteria_number: updated.criteria_number,
    status: updated.status,
    achieved_in_lesson_number: updated.achieved_in_lesson_number,
    achieved_at: updated.achieved_at,
    notes: updated.notes,
    notes_free_text: updated.notes_free_text,
    last_updated_at: updated.last_updated_at,
  };
};

const createAssessmentRecordsForEnrolment = async (enrolmentId, childId, levelId) => {
  const criteria = await db('assessment_criteria')
    .where({ level_id: levelId, is_active: true })
    .orderBy('criteria_number', 'asc');

  if (criteria.length === 0) return;

  const records = criteria.map((c) => ({
    child_id: childId,
    criteria_id: c.id,
    enrolment_id: enrolmentId,
    status: 'not_yet_assessed',
  }));

  await db('assessment_record').insert(records);
};

const getAchievedCount = async (childId, enrolmentId) => {
  const result = await db('assessment_record')
    .where({ child_id: childId, enrolment_id: enrolmentId, status: 'achieved' })
    .count('* as count')
    .first();
  return parseInt(result.count);
};

module.exports = {
  getChildAssessments,
  updateAssessmentRecord,
  createAssessmentRecordsForEnrolment,
  getAchievedCount,
};
