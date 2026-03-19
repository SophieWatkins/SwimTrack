const router = require('express').Router();
const paymentController = require('../controllers/paymentController');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const { loadParentProfile } = require('../middleware/ownership');
const { paymentLimiter } = require('../middleware/rateLimiter');
const { createPaymentIntentSchema, confirmPaymentSchema } = require('../validators/payment');

router.use(authenticate, authorize('parent'), loadParentProfile);

router.post(
  '/create-intent',
  paymentLimiter,
  validate(createPaymentIntentSchema),
  paymentController.createIntent
);

router.post(
  '/confirm',
  paymentLimiter,
  validate(confirmPaymentSchema),
  paymentController.confirm
);

router.get('/history', paymentController.getHistory);

module.exports = router;
