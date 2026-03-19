const db = require('../config/database');
const AppError = require('../utils/AppError');

const createTerm = async (adminId, data) => {
  // Check for overlapping dates
  const overlap = await db('term')
    .where(function () {
      this.where('start_date', '<=', data.end_date || data.start_date)
        .andWhere('end_date', '>=', data.start_date);
    })
    .first();

  if (overlap) {
    const err = new AppError(
      `The dates you have entered overlap with ${overlap.term_name} (${overlap.start_date} - ${overlap.end_date}). Please adjust the dates before continuing.`,
      422,
      'TERM_DATES_OVERLAP'
    );
    err.meta = {
      conflicting_term: {
        term_name: overlap.term_name,
        start_date: overlap.start_date,
        end_date: overlap.end_date,
      },
    };
    throw err;
  }

  // Calculate end_date if not provided (10 weeks from start)
  const endDate = data.end_date || new Date(new Date(data.start_date).getTime() + 9 * 7 * 24 * 60 * 60 * 1000);

  const admin = await db('admin').where({ user_id: adminId }).first();

  const [term] = await db('term')
    .insert({
      term_name: data.term_name,
      start_date: data.start_date,
      end_date: endDate,
      number_of_lessons: data.number_of_lessons || 10,
      booking_open_date: data.booking_open_date,
      payment_deadline: data.payment_deadline,
      block_payment_amount: data.block_payment_amount
        ? Math.round(data.block_payment_amount * 100)
        : 6000,
      status: 'upcoming',
      created_by_admin_id: admin.id,
    })
    .returning('*');

  return formatTerm(term);
};

const getTerms = async (status) => {
  let query = db('term').orderBy('start_date', 'desc');
  if (status) {
    query = query.where({ status });
  }
  const terms = await query;
  return terms.map(formatTerm);
};

const getTerm = async (termId) => {
  const term = await db('term').where({ id: termId }).first();
  if (!term) throw new AppError('Term not found.', 404, 'NOT_FOUND');
  return formatTerm(term);
};

const updateTerm = async (termId, data) => {
  const updates = { ...data, updated_at: new Date() };
  if (data.block_payment_amount) {
    updates.block_payment_amount = Math.round(data.block_payment_amount * 100);
  }
  await db('term').where({ id: termId }).update(updates);
  return getTerm(termId);
};

const setCurrentTerm = async (termId) => {
  await db('term').update({ is_current: false });
  await db('term').where({ id: termId }).update({ is_current: true, status: 'active' });
  return getTerm(termId);
};

const formatTerm = (term) => ({
  term_id: term.id,
  term_name: term.term_name,
  start_date: term.start_date,
  end_date: term.end_date,
  number_of_lessons: term.number_of_lessons,
  booking_open_date: term.booking_open_date,
  payment_deadline: term.payment_deadline,
  block_payment_amount: term.block_payment_amount / 100,
  status: term.status,
  is_current: term.is_current,
  created_at: term.created_at,
});

module.exports = { createTerm, getTerms, getTerm, updateTerm, setCurrentTerm };
