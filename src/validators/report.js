const Joi = require('joi');

const termReportSchema = Joi.object({
  child_id: Joi.string().uuid().required(),
  enrolment_id: Joi.string().uuid().required(),
  term_id: Joi.string().uuid().required(),
  result: Joi.string().valid('passed', 'not_passed').required(),
  overall_progress_rating: Joi.string()
    .valid('excellent', 'very_good', 'good', 'satisfactory', 'needs_improvement')
    .required(),
  focus_area_1: Joi.string().max(255).optional().allow(null, ''),
  focus_area_2: Joi.string().max(255).optional().allow(null, ''),
  instructor_comment: Joi.string().min(20).max(1000).required(),
});

const midTermReportSchema = Joi.object({
  child_id: Joi.string().uuid().required(),
  enrolment_id: Joi.string().uuid().required(),
  term_id: Joi.string().uuid().required(),
  level_up_recommended: Joi.boolean().default(false),
  instructor_comment: Joi.string().max(1000).optional().allow(null, ''),
});

module.exports = { termReportSchema, midTermReportSchema };
