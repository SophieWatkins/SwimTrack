const Joi = require('joi');

const createInstructorSchema = Joi.object({
  first_name: Joi.string().max(50).required(),
  last_name: Joi.string().max(50).required(),
  display_name: Joi.string().max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  access_level: Joi.string().valid('instructor', 'senior_instructor').default('instructor'),
});

module.exports = { createInstructorSchema };
