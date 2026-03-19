const db = require('../config/database');
const AppError = require('../utils/AppError');
const {
  MAX_SATURDAY_CLASSES_PER_LEVEL,
  MAX_WEEKDAY_CLASSES_PER_LEVEL,
  WEEKEND_DAYS,
} = require('../utils/constants');

const createClass = async (adminId, data) => {
  const isSaturday = data.day_of_week === 'saturday';
  const isSunday = data.day_of_week === 'sunday';
  const isWeekend = isSaturday || isSunday;

  // Check max classes per level per term
  if (isWeekend) {
    const satCount = await db('class')
      .where({ level_id: data.level_id, term_id: data.term_id })
      .whereIn('day_of_week', WEEKEND_DAYS)
      .where('status', '!=', 'cancelled')
      .count('* as count')
      .first();

    if (parseInt(satCount.count) >= MAX_SATURDAY_CLASSES_PER_LEVEL) {
      const err = new AppError(
        `This level already has the maximum of ${MAX_SATURDAY_CLASSES_PER_LEVEL} Saturday/weekend classes for this term.`,
        422,
        'MAXIMUM_SATURDAY_CLASSES_EXCEEDED'
      );
      err.meta = {
        current_saturday_classes: parseInt(satCount.count),
        maximum_saturday_classes: MAX_SATURDAY_CLASSES_PER_LEVEL,
      };
      throw err;
    }
  } else {
    const weekdayCount = await db('class')
      .where({ level_id: data.level_id, term_id: data.term_id })
      .whereNotIn('day_of_week', WEEKEND_DAYS)
      .where('status', '!=', 'cancelled')
      .count('* as count')
      .first();

    if (parseInt(weekdayCount.count) >= MAX_WEEKDAY_CLASSES_PER_LEVEL) {
      const err = new AppError(
        `This level already has the maximum of ${MAX_WEEKDAY_CLASSES_PER_LEVEL} weekday classes for this term.`,
        422,
        'MAXIMUM_WEEKDAY_CLASSES_EXCEEDED'
      );
      err.meta = {
        current_weekday_classes: parseInt(weekdayCount.count),
        maximum_weekday_classes: MAX_WEEKDAY_CLASSES_PER_LEVEL,
      };
      throw err;
    }
  }

  const admin = await db('admin').where({ user_id: adminId }).first();

  const [cls] = await db('class')
    .insert({
      level_id: data.level_id,
      term_id: data.term_id,
      instructor_id: data.instructor_id,
      day_of_week: data.day_of_week,
      start_time: data.start_time,
      duration_minutes: data.duration_minutes || 30,
      max_capacity: data.max_capacity || 10,
      current_enrolment: 0,
      status: 'active',
      created_by_admin_id: admin.id,
    })
    .returning('*');

  return formatClass(cls);
};

const getClasses = async (filters = {}) => {
  let query = db('class')
    .join('level', 'class.level_id', 'level.id')
    .join('term', 'class.term_id', 'term.id')
    .join('instructor', 'class.instructor_id', 'instructor.id')
    .select(
      'class.*',
      'level.level_number',
      'level.level_name',
      'term.term_name',
      'instructor.display_name'
    );

  if (filters.term_id) query = query.where('class.term_id', filters.term_id);
  if (filters.level_id) query = query.where('class.level_id', filters.level_id);
  if (filters.instructor_id) query = query.where('class.instructor_id', filters.instructor_id);
  if (filters.day_of_week) query = query.where('class.day_of_week', filters.day_of_week);
  if (filters.status) query = query.where('class.status', filters.status);

  const classes = await query.orderBy('level.level_number').orderBy('class.day_of_week');
  return classes.map((c) => ({
    class_id: c.id,
    level: { level_number: c.level_number, level_name: c.level_name },
    term: { term_name: c.term_name },
    instructor: { display_name: c.display_name },
    day_of_week: c.day_of_week,
    start_time: c.start_time,
    duration_minutes: c.duration_minutes,
    max_capacity: c.max_capacity,
    current_enrolment: c.current_enrolment,
    spaces_available: c.max_capacity - c.current_enrolment,
    status: c.status,
    created_at: c.created_at,
  }));
};

const getClassAvailability = async (classId) => {
  const cls = await db('class')
    .join('level', 'class.level_id', 'level.id')
    .join('term', 'class.term_id', 'term.id')
    .join('instructor', 'class.instructor_id', 'instructor.id')
    .where('class.id', classId)
    .select(
      'class.*',
      'level.level_number',
      'term.term_name',
      'term.start_date',
      'instructor.display_name'
    )
    .first();

  if (!cls) throw new AppError('Class not found.', 404, 'NOT_FOUND');

  const waitingCount = await db('waiting_list')
    .where({ class_id: classId, status: 'waiting' })
    .count('* as count')
    .first();

  const spacesAvailable = cls.max_capacity - cls.current_enrolment;

  return {
    class_id: cls.id,
    level_number: cls.level_number,
    day_of_week: cls.day_of_week,
    start_time: cls.start_time,
    duration_minutes: cls.duration_minutes,
    instructor: { display_name: cls.display_name },
    term: { term_name: cls.term_name, start_date: cls.start_date },
    max_capacity: cls.max_capacity,
    current_enrolment: cls.current_enrolment,
    spaces_available: spacesAvailable,
    is_full: spacesAvailable <= 0,
    waiting_list_count: parseInt(waitingCount.count),
  };
};

const formatClass = (cls) => ({
  class_id: cls.id,
  level_id: cls.level_id,
  term_id: cls.term_id,
  instructor_id: cls.instructor_id,
  day_of_week: cls.day_of_week,
  start_time: cls.start_time,
  duration_minutes: cls.duration_minutes,
  max_capacity: cls.max_capacity,
  current_enrolment: cls.current_enrolment,
  status: cls.status,
  created_at: cls.created_at,
});

module.exports = { createClass, getClasses, getClassAvailability };
