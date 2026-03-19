/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("assessment_criteria", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("level_id")
      .references("id")
      .inTable("level")
      .notNullable();
    table.integer("criteria_number").notNullable();
    table.string("criteria_name", 255).notNullable();
    table.text("criteria_description").notNullable();
    table.boolean("is_active").defaultTo(true);
    table.uuid("effective_from_term_id").nullable();
    table
      .uuid("updated_by_admin_id")
      .references("id")
      .inTable("admin")
      .nullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });

  await knex.raw(
    "ALTER TABLE assessment_criteria ADD CONSTRAINT criteria_number_range CHECK (criteria_number >= 1 AND criteria_number <= 8)"
  );

  await knex.raw(
    "CREATE UNIQUE INDEX assessment_criteria_level_number_active ON assessment_criteria (level_id, criteria_number) WHERE is_active = true"
  );
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("assessment_criteria");
};
