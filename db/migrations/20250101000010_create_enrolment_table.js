/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("enrolment", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("child_id")
      .references("id")
      .inTable("child")
      .notNullable();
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
    table
      .uuid("level_id")
      .references("id")
      .inTable("level")
      .notNullable();
    table
      .enum(
        "enrolment_status",
        ["confirmed", "pending_payment", "forfeited", "cancelled"],
        {
          useNative: true,
          enumName: "enrolment_status_enum",
        }
      )
      .defaultTo("pending_payment");
    table.uuid("payment_id").nullable();
    table.timestamp("enrolled_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });

  await knex.raw(
    "CREATE UNIQUE INDEX enrolment_child_term_active ON enrolment (child_id, term_id) WHERE enrolment_status IN ('confirmed', 'pending_payment')"
  );
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("enrolment");
  await knex.raw("DROP TYPE IF EXISTS enrolment_status_enum");
};
