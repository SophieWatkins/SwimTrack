/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("instructor", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("user_id")
      .references("id")
      .inTable("user")
      .onDelete("CASCADE")
      .unique()
      .notNullable();
    table.string("first_name", 50).notNullable();
    table.string("last_name", 50).notNullable();
    table.string("display_name", 100).notNullable();
    table
      .enum("access_level", ["instructor", "senior_instructor"], {
        useNative: true,
        enumName: "instructor_access_level_enum",
      })
      .defaultTo("instructor");
    table
      .uuid("created_by_admin_id")
      .references("id")
      .inTable("admin")
      .notNullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("instructor");
  await knex.raw("DROP TYPE IF EXISTS instructor_access_level_enum");
};
