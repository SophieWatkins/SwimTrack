const Joi = require('joi');

const submitPreferencesSchema = Joi.object({
  child_id: Joi.string().uuid().required(),
  term_id: Joi.string().uuid().required(),
  first_choice_class_id: Joi.string().uuid().required(),
  second_choice_class_id: Joi.string().uuid().disallow(Joi.ref('first_choice_class_id')).required(),
  third_choice_class_id: Joi.string().uuid()
    .disallow(Joi.ref('first_choice_class_id'))
    .disallow(Joi.ref('second_choice_class_id'))
    .required(),
});

module.exports = { submitPreferencesSchema };
