const db = require('../config/database');
const AppError = require('../utils/AppError');
const { MAX_SAVED_CARDS } = require('../utils/constants');

const getSavedCards = async (parentId) => {
  const cards = await db('saved_card')
    .where({ parent_id: parentId })
    .orderBy('created_at', 'desc');

  return cards.map((c) => ({
    saved_card_id: c.id,
    card_type: c.card_type,
    card_last_four: c.card_last_four,
    expiry_month: c.expiry_month,
    expiry_year: c.expiry_year,
    is_default: c.is_default,
    is_expired: c.is_expired,
  }));
};

const addSavedCard = async (parentId, data) => {
  const count = await db('saved_card')
    .where({ parent_id: parentId })
    .count('* as count')
    .first();

  if (parseInt(count.count) >= MAX_SAVED_CARDS) {
    const err = new AppError(
      `You can save a maximum of ${MAX_SAVED_CARDS} cards on your account.`,
      422,
      'MAXIMUM_CARDS_REACHED'
    );
    err.meta = { current_card_count: parseInt(count.count), maximum_cards: MAX_SAVED_CARDS };
    throw err;
  }

  // If setting as default, unset others
  if (data.set_as_default) {
    await db('saved_card').where({ parent_id: parentId }).update({ is_default: false });
  }

  // Stub: extract card details from Stripe payment method
  const [card] = await db('saved_card')
    .insert({
      parent_id: parentId,
      card_token: data.stripe_payment_method_id,
      card_type: 'Visa',
      card_last_four: '4242',
      expiry_month: 12,
      expiry_year: 2028,
      is_default: data.set_as_default || false,
      is_expired: false,
    })
    .returning('*');

  return {
    saved_card_id: card.id,
    card_type: card.card_type,
    card_last_four: card.card_last_four,
    expiry_month: card.expiry_month,
    expiry_year: card.expiry_year,
    is_default: card.is_default,
    is_expired: card.is_expired,
    created_at: card.created_at,
  };
};

const deleteSavedCard = async (cardId, parentId) => {
  const card = await db('saved_card').where({ id: cardId, parent_id: parentId }).first();
  if (!card) throw new AppError('Card not found.', 404, 'NOT_FOUND');

  await db('saved_card').where({ id: cardId }).delete();

  // Check for outstanding payments
  const pendingPayment = await db('payment')
    .join('enrolment', 'payment.enrolment_id', 'enrolment.id')
    .where({ 'payment.parent_id': parentId, 'payment.status': 'pending' })
    .first();

  return {
    message: `Card ending ${card.card_last_four} has been removed from your account.`,
    outstanding_payment_warning: !!pendingPayment,
  };
};

module.exports = { getSavedCards, addSavedCard, deleteSavedCard };
