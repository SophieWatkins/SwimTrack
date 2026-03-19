const Joi = require('joi');

const createClassSchema = Joi.object({
  level_id: Joi.string().uuid().required(),
  term_id: Joi.string().uuid().required(),
  instructor_id: Joi.string().uuid().required(),
  day_of_week: Joi.string()
    .valid('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')
    .required(),
  start_time: Joi.string()
    .pattern(/^\d{2}:\d{2}$/)
    .required(),
  duration_minutes: Joi.number().integer().min(15).max(120).default(30),
  max_capacity: Joi.number().integer().min(1).max(30).default(10),
});

module.exports = { createClassSchema };
