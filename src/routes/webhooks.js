const router = require('express').Router();
const webhookController = require('../controllers/webhookController');

// Stripe webhook - no auth required, raw body parsing handled in app.js
router.post('/stripe', webhookController.stripeWebhook);

module.exports = router;
