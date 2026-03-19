const Joi = require('joi');

const createChildSchema = Joi.object({
  first_name: Joi.string().max(50).required(),
  last_name: Joi.string().max(50).required(),
  date_of_birth: Joi.date().iso().required(),
  photo_base64: Joi.string().optional().allow(null, ''),
});

const updateChildSchema = Joi.object({
  first_name: Joi.string().max(50),
  last_name: Joi.string().max(50),
  photo_base64: Joi.string().optional().allow(null, ''),
}).min(1);

module.exports = { createChildSchema, updateChildSchema };
