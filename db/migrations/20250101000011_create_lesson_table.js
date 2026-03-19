/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("lesson", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("class_id")
      .references("id")
      .inTable("class")
      .notNullable();
    table
      .uuid("term_id")
      .references("id")
      .inTable("term")
      .notNullable();
    table.integer("lesson_number").notNullable();
    table.date("lesson_date").notNullable();
    table.boolean("is_mid_term").defaultTo(false);
    table.boolean("is_end_of_term").defaultTo(false);
    table
      .uuid("submitted_by_instructor_id")
      .references("id")
      .inTable("instructor")
      .nullable();
    table.timestamp("submitted_at").nullable();
    table
      .enum("status", ["scheduled", "submitted", "cancelled"], {
        useNative: true,
        enumName: "lesson_status_enum",
      })
      .defaultTo("scheduled");
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.unique(["class_id", "lesson_number"]);
  });

  await knex.raw(
    "ALTER TABLE lesson ADD CONSTRAINT lesson_number_range CHECK (lesson_number >= 1 AND lesson_number <= 10)"
  );
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("lesson");
  await knex.raw("DROP TYPE IF EXISTS lesson_status_enum");
};
