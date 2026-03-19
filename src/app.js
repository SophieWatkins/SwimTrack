require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const passport = require('./config/passport');
const { defaultLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const { success } = require('./utils/response');

const app = express();

// Security
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));

// Stripe webhook needs raw body - must be before express.json()
app.use('/api/v1/webhooks/stripe', express.raw({ type: 'application/json' }));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Rate limiting
app.use('/api/', defaultLimiter);

// Passport
app.use(passport.initialize());

// Health check
app.get('/health', (req, res) => {
  success(res, { status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/parents', require('./routes/parents'));
app.use('/api/v1/children', require('./routes/children'));
app.use('/api/v1/terms', require('./routes/terms'));
app.use('/api/v1/classes', require('./routes/classes'));
app.use('/api/v1/enrolments', require('./routes/enrolments'));
app.use('/api/v1/assessments', require('./routes/assessments'));
app.use('/api/v1/reports', require('./routes/reports'));
app.use('/api/v1/level-up-requests', require('./routes/levelUpRequests'));
app.use('/api/v1/slot-preferences', require('./routes/slotPreferences'));
app.use('/api/v1/waiting-list', require('./routes/waitingList'));
app.use('/api/v1/payments', require('./routes/payments'));
app.use('/api/v1/saved-cards', require('./routes/savedCards'));
app.use('/api/v1/badges', require('./routes/badges'));
app.use('/api/v1/notifications', require('./routes/notifications'));
app.use('/api/v1/admin', require('./routes/admin'));
app.use('/api/v1/instructors', require('./routes/instructors'));
app.use('/api/v1/webhooks', require('./routes/webhooks'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    data: null,
    errors: [
      {
        code: 'NOT_FOUND',
        message: `Route ${req.method} ${req.originalUrl} not found.`,
      },
    ],
  });
});

// Error handler
app.use(errorHandler);

module.exports = app;
