/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("waiting_list", (table) => {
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
    table.integer("preference_rank").notNullable();
    table.integer("position").notNullable();
    table
      .enum(
        "status",
        ["waiting", "offered", "accepted", "declined", "expired", "removed"],
        {
          useNative: true,
          enumName: "waiting_list_status_enum",
        }
      )
      .defaultTo("waiting");
    table.timestamp("offered_at").nullable();
    table.timestamp("offer_expires_at").nullable();
    table.timestamp("responded_at").nullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.timestamp("updated_at").defaultTo(knex.fn.now());
  });

  await knex.raw(
    "ALTER TABLE waiting_list ADD CONSTRAINT preference_rank_range CHECK (preference_rank >= 1 AND preference_rank <= 3)"
  );
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("waiting_list");
  await knex.raw("DROP TYPE IF EXISTS waiting_list_status_enum");
};
