const rateLimit = require('express-rate-limit');

const isTest = process.env.NODE_ENV === 'test';

const defaultLimiter = rateLimit({
  skip: () => isTest,
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    errors: [
      {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests. Please try again later.',
      },
    ],
  },
});

const authLimiter = rateLimit({
  skip: () => isTest,
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    errors: [
      {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many authentication attempts. Please try again later.',
      },
    ],
  },
});

const paymentLimiter = rateLimit({
  skip: () => isTest,
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    errors: [
      {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many payment requests. Please try again later.',
      },
    ],
  },
});

module.exports = { defaultLimiter, authLimiter, paymentLimiter };
