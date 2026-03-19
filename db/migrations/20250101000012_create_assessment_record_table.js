/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("assessment_record", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("child_id")
      .references("id")
      .inTable("child")
      .notNullable();
    table
      .uuid("criteria_id")
      .references("id")
      .inTable("assessment_criteria")
      .notNullable();
    table
      .uuid("enrolment_id")
      .references("id")
      .inTable("enrolment")
      .notNullable();
    table
      .enum("status", ["not_yet_assessed", "in_progress", "achieved"], {
        useNative: true,
        enumName: "assessment_status_enum",
      })
      .defaultTo("not_yet_assessed");
    table.integer("achieved_in_lesson_number").nullable();
    table.timestamp("achieved_at").nullable();
    table
      .uuid("marked_by_instructor_id")
      .references("id")
      .inTable("instructor")
      .nullable();
    table.string("notes", 255).nullable();
    table.string("notes_free_text", 500).nullable();
    table.timestamp("last_updated_at").defaultTo(knex.fn.now());
    table.unique(["child_id", "criteria_id", "enrolment_id"]);
  });

  await knex.raw(
    "ALTER TABLE assessment_record ADD CONSTRAINT achieved_lesson_range CHECK (achieved_in_lesson_number >= 1 AND achieved_in_lesson_number <= 10)"
  );
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("assessment_record");
  await knex.raw("DROP TYPE IF EXISTS assessment_status_enum");
};
