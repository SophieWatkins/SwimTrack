/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("audit_log", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .enum("actor_type", ["admin", "instructor", "system"], {
        useNative: true,
        enumName: "audit_actor_type_enum",
      })
      .notNullable();
    table.uuid("actor_id").notNullable();
    table.string("action", 255).notNullable();
    table.string("entity_type", 50).notNullable();
    table.uuid("entity_id").notNullable();
    table.jsonb("before_state").nullable();
    table.jsonb("after_state").nullable();
    table.string("ip_address", 45).nullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.index(["entity_type", "entity_id"]);
    table.index(["actor_id", "created_at"]);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("audit_log");
  await knex.raw("DROP TYPE IF EXISTS audit_actor_type_enum");
};
