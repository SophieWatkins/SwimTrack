const logger = require('../config/logger');

const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let errors = [];

  // Joi validation errors
  if (err.isJoi || err.name === 'ValidationError') {
    statusCode = 422;
    errors = (err.details || []).map((d) => ({
      code: 'VALIDATION_ERROR',
      message: d.message,
      field: d.path ? d.path.join('.') : null,
    }));
  }
  // Custom AppError
  else if (err.isOperational) {
    errors = [
      {
        code: err.code,
        message: err.message,
        field: err.field,
        ...(err.meta ? { meta: err.meta } : {}),
      },
    ];
  }
  // JWT errors
  else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    errors = [{ code: 'INVALID_TOKEN', message: 'Invalid or expired token.' }];
  }
  // Unknown errors
  else {
    logger.error('Unhandled error:', err);
    errors = [
      {
        code: 'INTERNAL_ERROR',
        message:
          process.env.NODE_ENV === 'production'
            ? 'An unexpected error occurred.'
            : err.message,
      },
    ];
  }

  res.status(statusCode).json({
    success: false,
    data: null,
    errors,
  });
};

module.exports = errorHandler;
