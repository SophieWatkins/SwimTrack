/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("notification", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .enum("recipient_type", ["parent", "instructor", "admin"], {
        useNative: true,
        enumName: "notification_recipient_type_enum",
      })
      .notNullable();
    table.uuid("recipient_id").notNullable();
    table.string("notification_code", 20).notNullable();
    table
      .enum("channel", ["push", "email", "in_app", "portal_alert"], {
        useNative: true,
        enumName: "notification_channel_enum",
      })
      .notNullable();
    table.string("title", 255).notNullable();
    table.text("body").notNullable();
    table
      .enum("status", ["pending", "sent", "delivered", "failed", "read"], {
        useNative: true,
        enumName: "notification_status_enum",
      })
      .defaultTo("pending");
    table.timestamp("sent_at").nullable();
    table.timestamp("delivered_at").nullable();
    table.timestamp("read_at").nullable();
    table.string("related_entity_type", 50).nullable();
    table.uuid("related_entity_id").nullable();
    table.jsonb("metadata").nullable();
    table.integer("retry_count").defaultTo(0);
    table.timestamp("created_at").defaultTo(knex.fn.now());
    table.index(["recipient_id", "status"]);
    table.index(["recipient_id", "created_at"]);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("notification");
  await knex.raw("DROP TYPE IF EXISTS notification_recipient_type_enum");
  await knex.raw("DROP TYPE IF EXISTS notification_channel_enum");
  await knex.raw("DROP TYPE IF EXISTS notification_status_enum");
};
