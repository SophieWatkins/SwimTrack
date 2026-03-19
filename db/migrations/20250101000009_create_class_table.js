/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("class", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("level_id")
      .references("id")
      .inTable("level")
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
      .enum(
        "day_of_week",
        ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
        {
          useNative: true,
          enumName: "day_of_week_enum",
        }
      )
      .notNullable();
    table.time("start_time").notNullable();
    table.integer("duration_minutes").notNullable().defaultTo(30);
    table.integer("max_capacity").notNullable().defaultTo(10);
    table.integer("current_enrolment").notNullable().defaultTo(0);
    table
      .enum("status", ["active", "cancelled", "full"], {
        useNative: true,
        enumName: "class_status_enum",
      })
      .defaultTo("active");
    table
      .uuid("created_by_admin_id")
      .references("id")
      .inTable("admin")
      .notNullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });

  await knex.raw(
    "ALTER TABLE class ADD CONSTRAINT max_capacity_limit CHECK (max_capacity <= 30)"
  );
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("class");
  await knex.raw("DROP TYPE IF EXISTS day_of_week_enum");
  await knex.raw("DROP TYPE IF EXISTS class_status_enum");
};
