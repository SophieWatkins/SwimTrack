const db = require('../config/database');
const AppError = require('../utils/AppError');
const { CRITERIA_PER_LEVEL } = require('../utils/constants');
const assessmentService = require('./assessmentService');
const notificationService = require('./notificationService');

const submitTermReport = async (instructorId, data) => {
  const { child_id, enrolment_id, term_id, result, overall_progress_rating, focus_area_1, focus_area_2, instructor_comment } = data;

  const enrolment = await db('enrolment').where({ id: enrolment_id }).first();
  if (!enrolment) throw new AppError('Enrolment not found.', 404, 'NOT_FOUND');

  // Check all 8 criteria for pass
  if (result === 'passed') {
    const achievedCount = await assessmentService.getAchievedCount(child_id, enrolment_id);
    if (achievedCount < CRITERIA_PER_LEVEL) {
      throw new AppError(
        `All ${CRITERIA_PER_LEVEL} assessment criteria must be achieved before marking as passed. Currently ${achievedCount} achieved.`,
        422,
        'CRITERIA_NOT_MET'
      );
    }
  }

  // Check for existing report
  const existing = await db('term_report').where({ child_id, enrolment_id, term_id }).first();
  if (existing) {
    throw new AppError('A term report already exists for this enrolment.', 409, 'REPORT_EXISTS');
  }

  const [report] = await db('term_report')
    .insert({
      child_id,
      enrolment_id,
      term_id,
      instructor_id: instructorId,
      result,
      overall_progress_rating,
      focus_area_1: focus_area_1 || null,
      focus_area_2: focus_area_2 || null,
      instructor_comment,
    })
    .returning('*');

  // If passed, auto-award level badge
  if (result === 'passed') {
    const child = await db('child')
      .join('level', 'child.current_level_id', 'level.id')
      .where('child.id', child_id)
      .select('child.*', 'level.level_number')
      .first();

    const levelBadge = await db('badge')
      .where({ badge_type: 'level', level_id: child.current_level_id })
      .first();

    if (levelBadge) {
      const alreadyAwarded = await db('child_badge')
        .where({ child_id, badge_id: levelBadge.id })
        .first();

      if (!alreadyAwarded) {
        await db('child_badge').insert({
          child_id,
          badge_id: levelBadge.id,
          awarded_by_instructor_id: instructorId,
          awarded_by_system: true,
          term_id,
        });
      }
    }

    // Notify parent
    const parent = await db('parent').where({ id: child.parent_id }).first();
    await notificationService.createNotification({
      recipientType: 'parent',
      recipientId: parent.id,
      notificationCode: 'N-030',
      title: `${child.first_name} passed Level ${child.level_number}!`,
      body: `${child.first_name} has passed all criteria for Level ${child.level_number}. The term report is now available.`,
      relatedEntityType: 'TERM_REPORT',
      relatedEntityId: report.id,
    });
  }

  return {
    term_report_id: report.id,
    child_id,
    enrolment_id,
    term_id,
    result: report.result,
    overall_progress_rating: report.overall_progress_rating,
    focus_area_1: report.focus_area_1,
    focus_area_2: report.focus_area_2,
    instructor_comment: report.instructor_comment,
    submitted_at: report.submitted_at,
  };
};

const submitMidTermReport = async (instructorId, data) => {
  const { child_id, enrolment_id, term_id, level_up_recommended, instructor_comment } = data;

  const existing = await db('mid_term_report').where({ child_id, enrolment_id, term_id }).first();
  if (existing) {
    throw new AppError('A mid-term report already exists for this enrolment.', 409, 'REPORT_EXISTS');
  }

  const [report] = await db('mid_term_report')
    .insert({
      child_id,
      enrolment_id,
      term_id,
      instructor_id: instructorId,
      level_up_recommended: level_up_recommended || false,
      instructor_comment: instructor_comment || null,
    })
    .returning('*');

  return {
    mid_term_report_id: report.id,
    child_id,
    enrolment_id,
    term_id,
    level_up_recommended: report.level_up_recommended,
    instructor_comment: report.instructor_comment,
    submitted_at: report.submitted_at,
  };
};

const getTermReport = async (childId, termId) => {
  const report = await db('term_report')
    .join('instructor', 'term_report.instructor_id', 'instructor.id')
    .where({ 'term_report.child_id': childId, 'term_report.term_id': termId })
    .select('term_report.*', 'instructor.display_name as instructor_name')
    .first();

  if (!report) throw new AppError('Term report not found.', 404, 'NOT_FOUND');

  return {
    term_report_id: report.id,
    child_id: report.child_id,
    enrolment_id: report.enrolment_id,
    term_id: report.term_id,
    result: report.result,
    overall_progress_rating: report.overall_progress_rating,
    focus_area_1: report.focus_area_1,
    focus_area_2: report.focus_area_2,
    instructor_comment: report.instructor_comment,
    instructor_name: report.instructor_name,
    submitted_at: report.submitted_at,
  };
};

const getMidTermReport = async (childId, termId) => {
  const report = await db('mid_term_report')
    .join('instructor', 'mid_term_report.instructor_id', 'instructor.id')
    .where({ 'mid_term_report.child_id': childId, 'mid_term_report.term_id': termId })
    .select('mid_term_report.*', 'instructor.display_name as instructor_name')
    .first();

  if (!report) throw new AppError('Mid-term report not found.', 404, 'NOT_FOUND');

  return {
    mid_term_report_id: report.id,
    child_id: report.child_id,
    enrolment_id: report.enrolment_id,
    term_id: report.term_id,
    level_up_recommended: report.level_up_recommended,
    instructor_comment: report.instructor_comment,
    instructor_name: report.instructor_name,
    submitted_at: report.submitted_at,
  };
};

module.exports = {
  submitTermReport,
  submitMidTermReport,
  getTermReport,
  getMidTermReport,
};
