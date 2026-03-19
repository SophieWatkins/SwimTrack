const Joi = require('joi');

const updateParentSchema = Joi.object({
  first_name: Joi.string().max(50),
  last_name: Joi.string().max(50),
  phone_number: Joi.string().min(10).max(20),
  push_notifications_enabled: Joi.boolean(),
  email_notifications_enabled: Joi.boolean(),
}).min(1);

module.exports = { updateParentSchema };
