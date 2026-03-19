/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("child", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("parent_id")
      .references("id")
      .inTable("parent")
      .onDelete("CASCADE")
      .notNullable();
    table.string("first_name", 50).notNullable();
    table.string("last_name", 50).notNullable();
    table.date("date_of_birth").notNullable();
    table.text("photo_url").nullable();
    table
      .uuid("current_level_id")
      .references("id")
      .inTable("level")
      .nullable();
    table
      .enum("status", ["active", "deactivated", "pending_assignment"], {
        useNative: true,
        enumName: "child_status_enum",
      })
      .defaultTo("pending_assignment");
    table.boolean("age_alert_triggered").defaultTo(false);
    table.timestamp("age_alert_triggered_at").nullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("child");
  await knex.raw("DROP TYPE IF EXISTS child_status_enum");
};
