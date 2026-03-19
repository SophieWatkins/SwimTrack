const Joi = require('joi');

const updateAssessmentSchema = Joi.object({
  status: Joi.string().valid('not_yet_assessed', 'in_progress', 'achieved').required(),
  achieved_in_lesson_number: Joi.number().integer().min(1).max(10).when('status', {
    is: 'achieved',
    then: Joi.required(),
    otherwise: Joi.optional().allow(null),
  }),
  notes: Joi.string().max(255).optional().allow(null, ''),
  notes_free_text: Joi.string().max(500).optional().allow(null, ''),
});

module.exports = { updateAssessmentSchema };
