const bcrypt = require('bcryptjs');

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function (knex) {
  const email = process.env.ADMIN_EMAIL || 'admin@swimtrack.dev';
  const password = process.env.ADMIN_PASSWORD || 'Admin123#';

  // Check if admin already exists
  const existing = await knex('user').where({ email }).first();
  if (existing) return;

  const password_hash = await bcrypt.hash(password, 12);

  const [user] = await knex('user')
    .insert({
      email,
      password_hash,
      role: 'admin',
      account_status: 'active',
      email_verified: true,
      email_verified_at: new Date(),
    })
    .returning('*');

  await knex('admin').insert({
    user_id: user.id,
    first_name: 'System',
    last_name: 'Admin',
  });
};
