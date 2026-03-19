/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.raw("CREATE EXTENSION IF NOT EXISTS pgcrypto");

  await knex.schema.createTable("user", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("email", 255).unique().notNullable();
    table.string("password_hash", 255).notNullable();
    table
      .enum("role", ["parent", "instructor", "senior_instructor", "admin"], {
        useNative: true,
        enumName: "user_role_enum",
      })
      .notNullable();
    table
      .enum("account_status", ["active", "suspended", "deactivated"], {
        useNative: true,
        enumName: "account_status_enum",
      })
      .defaultTo("active");
    table.boolean("email_verified").defaultTo(false);
    table.timestamp("email_verified_at").nullable();
    table.integer("failed_login_attempts").defaultTo(0);
    table.timestamp("account_locked_until").nullable();
    table.timestamp("last_login_at").nullable();
    table.text("refresh_token").nullable();
    table.string("two_factor_secret", 255).nullable();
    table.boolean("two_factor_enabled").defaultTo(false);
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("user");
  await knex.raw("DROP TYPE IF EXISTS user_role_enum");
  await knex.raw("DROP TYPE IF EXISTS account_status_enum");
};
