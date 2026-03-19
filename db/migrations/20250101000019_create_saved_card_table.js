/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("saved_card", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("parent_id")
      .references("id")
      .inTable("parent")
      .onDelete("CASCADE")
      .notNullable();
    table.string("card_token", 255).notNullable();
    table.string("card_type", 50).notNullable();
    table.string("card_last_four", 4).notNullable();
    table.integer("expiry_month").notNullable();
    table.integer("expiry_year").notNullable();
    table.boolean("is_default").defaultTo(false);
    table.boolean("is_expired").defaultTo(false);
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("saved_card");
};
