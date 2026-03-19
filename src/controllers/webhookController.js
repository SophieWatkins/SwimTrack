const paymentService = require('../services/paymentService');
const { success } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const logger = require('../config/logger');

exports.stripeWebhook = asyncHandler(async (req, res) => {
  let event;
  try {
    event = JSON.parse(req.body);
  } catch (err) {
    logger.error('Invalid Stripe webhook payload');
    return res.status(400).json({ error: 'Invalid payload' });
  }

  const result = await paymentService.handleStripeWebhook(event);
  success(res, result);
});
