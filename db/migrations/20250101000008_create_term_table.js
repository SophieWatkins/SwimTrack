/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("term", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("term_name", 100).notNullable();
    table.date("start_date").notNullable();
    table.date("end_date").notNullable();
    table.integer("number_of_lessons").notNullable().defaultTo(10);
    table.date("booking_open_date").notNullable();
    table.date("payment_deadline").notNullable();
    table.integer("block_payment_amount").notNullable().defaultTo(6000);
    table
      .enum("status", ["upcoming", "active", "completed"], {
        useNative: true,
        enumName: "term_status_enum",
      })
      .defaultTo("upcoming");
    table.boolean("is_current").defaultTo(false);
    table
      .uuid("created_by_admin_id")
      .references("id")
      .inTable("admin")
      .notNullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });

  await knex.raw(
    "CREATE UNIQUE INDEX term_is_current_unique ON term (is_current) WHERE is_current = true"
  );
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("term");
  await knex.raw("DROP TYPE IF EXISTS term_status_enum");
};
