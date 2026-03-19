const db = require('../config/database');
const AppError = require('../utils/AppError');
const { BLOCK_PAYMENT_PENCE, PAYMENT_GRACE_PERIOD_HOURS } = require('../utils/constants');
const notificationService = require('./notificationService');
const logger = require('../config/logger');

// Stubbed Stripe integration
const createPaymentIntent = async (parentId, data) => {
  const { enrolment_id, saved_card_id } = data;

  const enrolment = await db('enrolment')
    .join('child', 'enrolment.child_id', 'child.id')
    .join('class', 'enrolment.class_id', 'class.id')
    .join('term', 'enrolment.term_id', 'term.id')
    .join('level', 'enrolment.level_id', 'level.id')
    .where('enrolment.id', enrolment_id)
    .select(
      'enrolment.*',
      'child.first_name',
      'child.last_name',
      'class.day_of_week',
      'class.start_time',
      'term.term_name',
      'term.payment_deadline',
      'term.block_payment_amount',
      'level.level_number'
    )
    .first();

  if (!enrolment) throw new AppError('Enrolment not found.', 404, 'NOT_FOUND');

  const amount = enrolment.block_payment_amount || BLOCK_PAYMENT_PENCE;

  // Stub: generate fake payment intent
  const paymentIntentId = `pi_stub_${Date.now()}`;
  const clientSecret = `${paymentIntentId}_secret_${Math.random().toString(36).slice(2)}`;

  // Create pending payment record
  await db('payment').insert({
    parent_id: parentId,
    child_id: enrolment.child_id,
    enrolment_id,
    term_id: enrolment.term_id,
    amount,
    currency: 'GBP',
    status: 'pending',
    payment_provider: 'stripe',
    stripe_payment_intent_id: paymentIntentId,
    grace_period_ends: new Date(Date.now() + PAYMENT_GRACE_PERIOD_HOURS * 60 * 60 * 1000),
  });

  return {
    payment_intent_id: paymentIntentId,
    client_secret: clientSecret,
    amount,
    currency: 'gbp',
    payment_summary: {
      child_name: `${enrolment.first_name} ${enrolment.last_name}`,
      term_name: enrolment.term_name,
      class_time: `${enrolment.day_of_week} ${enrolment.start_time}`,
      level_number: enrolment.level_number,
      amount_display: `\u00A3${(amount / 100).toFixed(2)}`,
      payment_deadline: enrolment.payment_deadline,
    },
  };
};

const confirmPayment = async (parentId, data) => {
  const { payment_intent_id, enrolment_id, save_card } = data;

  // Check for duplicate
  const recent = await db('payment')
    .where({
      parent_id: parentId,
      enrolment_id,
      status: 'completed',
    })
    .where('paid_at', '>', new Date(Date.now() - 10 * 60 * 1000))
    .first();

  if (recent) {
    return {
      payment_id: recent.id,
      status: 'completed',
      is_duplicate: true,
      message: 'This payment has already been processed.',
    };
  }

  const payment = await db('payment')
    .where({ stripe_payment_intent_id: payment_intent_id, parent_id: parentId })
    .first();

  if (!payment) throw new AppError('Payment not found.', 404, 'NOT_FOUND');

  const now = new Date();

  // Stub: simulate successful payment
  await db('payment').where({ id: payment.id }).update({
    status: 'completed',
    payment_method: 'Visa',
    card_last_four: '4242',
    transaction_id: payment_intent_id,
    paid_at: now,
    updated_at: now,
  });

  // Update enrolment status
  await db('enrolment').where({ id: enrolment_id }).update({
    enrolment_status: 'confirmed',
    payment_id: payment.id,
    updated_at: now,
  });

  const enrolment = await db('enrolment')
    .join('child', 'enrolment.child_id', 'child.id')
    .join('class', 'enrolment.class_id', 'class.id')
    .join('term', 'enrolment.term_id', 'term.id')
    .where('enrolment.id', enrolment_id)
    .select('child.first_name', 'child.last_name', 'term.term_name', 'class.day_of_week', 'class.start_time')
    .first();

  const parent = await db('parent').where({ id: parentId }).first();
  const user = await db('user').where({ id: parent.user_id }).first();

  await notificationService.createNotification({
    recipientType: 'parent',
    recipientId: parentId,
    notificationCode: 'N-033',
    title: 'Payment confirmed',
    body: `Your payment of \u00A3${(payment.amount / 100).toFixed(2)} has been confirmed.`,
    relatedEntityType: 'PAYMENT',
    relatedEntityId: payment.id,
  });

  return {
    payment_id: payment.id,
    status: 'completed',
    amount: payment.amount / 100,
    currency: 'GBP',
    payment_method: 'Visa',
    card_last_four: '4242',
    transaction_id: payment_intent_id,
    paid_at: now,
    enrolment: {
      enrolment_id,
      enrolment_status: 'confirmed',
      child_name: `${enrolment.first_name} ${enrolment.last_name}`,
      term_name: enrolment.term_name,
      class_time: `${enrolment.day_of_week} ${enrolment.start_time}`,
    },
    receipt_sent_to: user.email,
    is_duplicate: false,
  };
};

const getPaymentHistory = async (parentId) => {
  const payments = await db('payment')
    .join('child', 'payment.child_id', 'child.id')
    .join('term', 'payment.term_id', 'term.id')
    .where('payment.parent_id', parentId)
    .select(
      'payment.*',
      'child.first_name',
      'child.last_name',
      'term.term_name'
    )
    .orderBy('payment.created_at', 'desc');

  return payments.map((p) => ({
    payment_id: p.id,
    child_name: `${p.first_name} ${p.last_name}`,
    term_name: p.term_name,
    amount: p.amount / 100,
    currency: p.currency,
    status: p.status,
    payment_method: p.payment_method,
    card_last_four: p.card_last_four,
    paid_at: p.paid_at,
    created_at: p.created_at,
  }));
};

const handleStripeWebhook = async (event) => {
  logger.info(`[STRIPE WEBHOOK] Event type: ${event.type}`);

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object;
    const payment = await db('payment')
      .where({ stripe_payment_intent_id: pi.id })
      .first();

    if (payment && payment.status !== 'completed') {
      await db('payment').where({ id: payment.id }).update({
        status: 'completed',
        paid_at: new Date(),
      });
      await db('enrolment').where({ id: payment.enrolment_id }).update({
        enrolment_status: 'confirmed',
        payment_id: payment.id,
      });
    }
  } else if (event.type === 'payment_intent.payment_failed') {
    const pi = event.data.object;
    const payment = await db('payment')
      .where({ stripe_payment_intent_id: pi.id })
      .first();

    if (payment) {
      await db('payment').where({ id: payment.id }).update({ status: 'failed' });
    }
  }

  return { received: true };
};

module.exports = {
  createPaymentIntent,
  confirmPayment,
  getPaymentHistory,
  handleStripeWebhook,
};
