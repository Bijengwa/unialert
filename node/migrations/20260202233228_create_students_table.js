exports.up = function (knex) {
  return knex.schema.createTable("students", (table) => {
    table.increments("id").primary();
    table.string("reg_number").notNullable().unique();
    table.string("name").notNullable();
    table.string("password").notNullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable("students");
};
