/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("term_report", (table) => {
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
    table
      .enum("result", ["passed", "not_passed"], {
        useNative: true,
        enumName: "term_report_result_enum",
      })
      .notNullable();
    table
      .enum(
        "overall_progress_rating",
        ["excellent", "very_good", "good", "satisfactory", "needs_improvement"],
        {
          useNative: true,
          enumName: "progress_rating_enum",
        }
      )
      .notNullable();
    table.string("focus_area_1", 255).nullable();
    table.string("focus_area_2", 255).nullable();
    table.text("instructor_comment").notNullable();
    table.timestamp("submitted_at").defaultTo(knex.fn.now());
    table.boolean("is_amended").defaultTo(false);
    table
      .uuid("amended_by_admin_id")
      .references("id")
      .inTable("admin")
      .nullable();
    table.timestamp("amended_at").nullable();
    table.text("amendment_reason").nullable();
    table.timestamp("parent_notified_at").nullable();
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("term_report");
  await knex.raw("DROP TYPE IF EXISTS term_report_result_enum");
  await knex.raw("DROP TYPE IF EXISTS progress_rating_enum");
};
