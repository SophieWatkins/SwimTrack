/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("badge", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .enum("badge_type", ["level", "distance"], {
        useNative: true,
        enumName: "badge_type_enum",
      })
      .notNullable();
    table.string("badge_name", 100).notNullable();
    table.text("badge_description").notNullable();
    table.string("badge_image_url", 255).notNullable();
    table
      .uuid("level_id")
      .references("id")
      .inTable("level")
      .nullable();
    table.integer("distance_metres").nullable();
    table.boolean("is_active").defaultTo(true);
    table.timestamp("created_at").defaultTo(knex.fn.now());
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("badge");
  await knex.raw("DROP TYPE IF EXISTS badge_type_enum");
};
