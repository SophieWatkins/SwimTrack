/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("payment", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("parent_id")
      .references("id")
      .inTable("parent")
      .notNullable();
    table
      .uuid("child_id")
      .references("id")
      .inTable("child")
      .notNullable();
    table
      .uuid("enrolment_id")
      .references("id")
      .inTable("enrolment")
      .notNullable();
    table
      .uuid("term_id")
      .references("id")
      .inTable("term")
      .notNullable();
    table.integer("amount").notNullable();
    table.string("currency", 3).notNullable().defaultTo("GBP");
    table
      .enum("status", ["pending", "completed", "failed", "refunded", "duplicate"], {
        useNative: true,
        enumName: "payment_status_enum",
      })
      .defaultTo("pending");
    table.string("payment_method", 50).nullable();
    table.string("card_last_four", 4).nullable();
    table.string("transaction_id", 255).nullable();
    table.string("payment_provider", 50).defaultTo("stripe");
    table.string("stripe_payment_intent_id", 255).nullable();
    table.timestamp("paid_at").nullable();
    table.timestamp("refunded_at").nullable();
    table.text("refund_reason").nullable();
    table.boolean("is_duplicate").defaultTo(false);
    table.timestamp("grace_period_ends").nullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("payment");
  await knex.raw("DROP TYPE IF EXISTS payment_status_enum");
};
