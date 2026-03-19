/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("level", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.integer("level_number").unique().notNullable();
    table.string("level_name", 50).notNullable();
    table.text("description").notNullable();
    table.integer("age_guidance_min").notNullable();
    table.integer("age_guidance_max").notNullable();
    table.boolean("is_final_level").defaultTo(false);
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });

  await knex.raw(
    "ALTER TABLE level ADD CONSTRAINT level_number_range CHECK (level_number >= 1 AND level_number <= 8)"
  );
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("level");
};
