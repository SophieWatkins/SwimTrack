/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("slot_preference", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table
      .uuid("child_id")
      .references("id")
      .inTable("child")
      .notNullable();
    table
      .uuid("parent_id")
      .references("id")
      .inTable("parent")
      .notNullable();
    table
      .uuid("term_id")
      .references("id")
      .inTable("term")
      .notNullable();
    table
      .uuid("first_choice_class_id")
      .references("id")
      .inTable("class")
      .notNullable();
    table
      .uuid("second_choice_class_id")
      .references("id")
      .inTable("class")
      .notNullable();
    table
      .uuid("third_choice_class_id")
      .references("id")
      .inTable("class")
      .notNullable();
    table
      .enum(
        "allocation_result",
        ["first_choice", "second_choice", "third_choice", "waiting_list", "pending"],
        {
          useNative: true,
          enumName: "allocation_result_enum",
        }
      )
      .nullable();
    table
      .uuid("allocated_class_id")
      .references("id")
      .inTable("class")
      .nullable();
    table.timestamp("allocated_at").nullable();
    table.timestamp("submitted_at").defaultTo(knex.fn.now());
    table.unique(["child_id", "term_id"]);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("slot_preference");
  await knex.raw("DROP TYPE IF EXISTS allocation_result_enum");
};
