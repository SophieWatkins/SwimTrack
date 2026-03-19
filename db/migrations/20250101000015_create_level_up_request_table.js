/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("level_up_request", (table) => {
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
      .notNullable();
    table
      .uuid("requested_by_instructor_id")
      .references("id")
      .inTable("instructor")
      .notNullable();
    table
      .uuid("from_level_id")
      .references("id")
      .inTable("level")
      .notNullable();
    table
      .uuid("to_level_id")
      .references("id")
      .inTable("level")
      .notNullable();
    table.text("instructor_note").nullable();
    table
      .enum("status", ["pending", "accepted", "deferred", "expired"], {
        useNative: true,
        enumName: "level_up_request_status_enum",
      })
      .defaultTo("pending");
    table.timestamp("parent_response_at").nullable();
    table.timestamp("expires_at").notNullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("level_up_request");
  await knex.raw("DROP TYPE IF EXISTS level_up_request_status_enum");
};
