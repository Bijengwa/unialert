exports.up = function (knex) {
  return knex.schema.createTable("announcements", (table) => {
    table.increments("id").primary();

    table.integer("lecturer_id")
      .unsigned()
      .references("id")
      .inTable("lecturers")
      .onDelete("CASCADE");

    table.string("type").notNullable();      // test | presentation | lecture
    table.string("topic").notNullable();
    table.string("venue").notNullable();
    table.timestamp("time").notNullable();
    table.integer("marks");

    table.timestamp("created_at").defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable("announcements");
};
