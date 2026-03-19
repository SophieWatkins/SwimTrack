const db = require('../config/database');
const AppError = require('../utils/AppError');

// Ensure parent owns the child
const ownsChild = async (req, res, next) => {
  const childId = req.params.child_id || req.body.child_id;
  if (!childId) return next();

  const parent = await db('parent').where({ user_id: req.user.id }).first();
  if (!parent) {
    return next(new AppError('Parent profile not found.', 404, 'NOT_FOUND'));
  }

  const child = await db('child').where({ id: childId, parent_id: parent.id }).first();
  if (!child) {
    return next(new AppError('Child not found or you do not have access.', 404, 'NOT_FOUND'));
  }

  req.parent = parent;
  req.child = child;
  next();
};

// Load parent profile for authenticated parent
const loadParentProfile = async (req, res, next) => {
  if (req.user.role !== 'parent') return next();
  const parent = await db('parent').where({ user_id: req.user.id }).first();
  if (!parent) {
    return next(new AppError('Parent profile not found.', 404, 'NOT_FOUND'));
  }
  req.parent = parent;
  next();
};

// Load instructor profile for authenticated instructor
const loadInstructorProfile = async (req, res, next) => {
  if (req.user.role !== 'instructor' && req.user.role !== 'senior_instructor') return next();
  const instructor = await db('instructor').where({ user_id: req.user.id }).first();
  if (!instructor) {
    return next(new AppError('Instructor profile not found.', 404, 'NOT_FOUND'));
  }
  req.instructor = instructor;
  next();
};

// Ensure instructor teaches the child's class
const teachesChild = async (req, res, next) => {
  if (req.user.role === 'admin') return next();

  const childId = req.params.child_id || req.body.child_id;
  if (!childId || !req.instructor) return next();

  const enrolment = await db('enrolment')
    .join('class', 'enrolment.class_id', 'class.id')
    .where({
      'enrolment.child_id': childId,
      'class.instructor_id': req.instructor.id,
    })
    .whereIn('enrolment.enrolment_status', ['confirmed', 'pending_payment'])
    .first();

  if (!enrolment) {
    return next(
      new AppError('You do not have permission to access this child.', 403, 'FORBIDDEN')
    );
  }

  next();
};

module.exports = { ownsChild, loadParentProfile, loadInstructorProfile, teachesChild };
