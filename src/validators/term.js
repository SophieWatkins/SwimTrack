const Joi = require('joi');

const createTermSchema = Joi.object({
  term_name: Joi.string().max(100).required(),
  start_date: Joi.date().iso().required(),
  end_date: Joi.date().iso().greater(Joi.ref('start_date')).optional(),
  number_of_lessons: Joi.number().integer().valid(10).default(10),
  booking_open_date: Joi.date().iso().less(Joi.ref('start_date')).required(),
  payment_deadline: Joi.date().iso().less(Joi.ref('start_date')).required(),
  block_payment_amount: Joi.number().positive().default(60.0),
});

const updateTermSchema = Joi.object({
  term_name: Joi.string().max(100),
  start_date: Joi.date().iso(),
  end_date: Joi.date().iso(),
  booking_open_date: Joi.date().iso(),
  payment_deadline: Joi.date().iso(),
  block_payment_amount: Joi.number().positive(),
  status: Joi.string().valid('upcoming', 'active', 'completed'),
}).min(1);

module.exports = { createTermSchema, updateTermSchema };
