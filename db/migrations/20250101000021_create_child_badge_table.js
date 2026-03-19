/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("child_badge", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("child_id")
      .references("id")
      .inTable("child")
      .notNullable();
    table
      .uuid("badge_id")
      .references("id")
      .inTable("badge")
      .notNullable();
    table.timestamp("awarded_at").defaultTo(knex.fn.now());
    table
      .uuid("awarded_by_instructor_id")
      .references("id")
      .inTable("instructor")
      .nullable();
    table.boolean("awarded_by_system").defaultTo(false);
    table
      .uuid("term_id")
      .references("id")
      .inTable("term")
      .notNullable();
    table.unique(["child_id", "badge_id"]);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("child_badge");
};
