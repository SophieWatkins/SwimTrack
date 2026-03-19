/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("parent", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("user_id")
      .references("id")
      .inTable("user")
      .onDelete("CASCADE")
      .unique()
      .notNullable();
    table.string("first_name", 50).notNullable();
    table.string("last_name", 50).notNullable();
    table.string("phone_number", 20).notNullable();
    table.boolean("push_notifications_enabled").defaultTo(true);
    table.boolean("email_notifications_enabled").defaultTo(true);
    table.boolean("email_deliverable").defaultTo(true);
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("parent");
};
