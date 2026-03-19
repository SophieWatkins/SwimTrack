const Joi = require('joi');

const createPaymentIntentSchema = Joi.object({
  enrolment_id: Joi.string().uuid().required(),
  saved_card_id: Joi.string().uuid().optional().allow(null),
});

const confirmPaymentSchema = Joi.object({
  payment_intent_id: Joi.string().required(),
  enrolment_id: Joi.string().uuid().required(),
  save_card: Joi.boolean().default(false),
});

module.exports = { createPaymentIntentSchema, confirmPaymentSchema };
