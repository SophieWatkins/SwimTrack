/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("mid_term_report", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("child_id")
      .references("id")
      .inTable("child")
      .notNullable();
    table
      .uuid("enrolment_id")
      .references("id")
      .inTable("enrolment")
      .unique()
      .notNullable();
    table
      .uuid("term_id")
      .references("id")
      .inTable("term")
      .notNullable();
    table
      .uuid("instructor_id")
      .references("id")
      .inTable("instructor")
      .notNullable();
    table.integer("criteria_achieved_count").notNullable();
    table.boolean("all_criteria_achieved").notNullable();
    table.boolean("level_up_recommended").defaultTo(false);
    table.text("instructor_comment").nullable();
    table.timestamp("submitted_at").defaultTo(knex.fn.now());
    table.timestamp("parent_notified_at").nullable();
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("mid_term_report");
};
