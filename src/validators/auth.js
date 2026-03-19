const Joi = require('joi');

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;

const registerSchema = Joi.object({
  first_name: Joi.string().max(50).required(),
  last_name: Joi.string().max(50).required(),
  email: Joi.string().email().required(),
  phone_number: Joi.string().min(10).max(20).required(),
  password: Joi.string().pattern(passwordPattern).required().messages({
    'string.pattern.base':
      'Password must be at least 8 characters and include an uppercase letter, number and special character.',
  }),
  password_confirmation: Joi.string().valid(Joi.ref('password')).required().messages({
    'any.only': 'Password confirmation must match password.',
  }),
  terms_accepted: Joi.boolean().valid(true).required().messages({
    'any.only': 'You must accept the terms and conditions to create an account.',
  }),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const verifyEmailSchema = Joi.object({
  token: Joi.string().required(),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
});

const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  password: Joi.string().pattern(passwordPattern).required().messages({
    'string.pattern.base':
      'Password must be at least 8 characters and include an uppercase letter, number and special character.',
  }),
  password_confirmation: Joi.string().valid(Joi.ref('password')).required().messages({
    'any.only': 'Password confirmation must match password.',
  }),
});

const changePasswordSchema = Joi.object({
  current_password: Joi.string().required(),
  new_password: Joi.string().pattern(passwordPattern).required().messages({
    'string.pattern.base':
      'Password must be at least 8 characters and include an uppercase letter, number and special character.',
  }),
  new_password_confirmation: Joi.string().valid(Joi.ref('new_password')).required().messages({
    'any.only': 'Password confirmation must match new password.',
  }),
});

const refreshTokenSchema = Joi.object({
  refresh_token: Joi.string().required(),
});

const twoFactorVerifySchema = Joi.object({
  token: Joi.string().length(6).required(),
});

module.exports = {
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  refreshTokenSchema,
  twoFactorVerifySchema,
};
