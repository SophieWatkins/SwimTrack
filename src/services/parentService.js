const db = require('../config/database');

const getProfile = async (userId) => {
  const parent = await db('parent')
    .join('user', 'parent.user_id', 'user.id')
    .where('user.id', userId)
    .select(
      'parent.id as parent_id',
      'parent.first_name',
      'parent.last_name',
      'user.email',
      'parent.phone_number',
      'user.email_verified',
      'parent.push_notifications_enabled',
      'parent.email_notifications_enabled',
      'user.account_status',
      'parent.created_at',
      'parent.updated_at'
    )
    .first();

  return parent;
};

const updateProfile = async (userId, data) => {
  const parent = await db('parent').where({ user_id: userId }).first();

  await db('parent').where({ id: parent.id }).update({
    ...data,
    updated_at: new Date(),
  });

  return getProfile(userId);
};

module.exports = { getProfile, updateProfile };
