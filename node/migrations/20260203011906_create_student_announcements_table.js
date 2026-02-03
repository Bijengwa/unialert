exports.up = function (knex) {
  return knex.schema.createTable("student_announcements", (table) => {
    table.increments("id").primary();

    table.integer("student_id")
      .unsigned()
      .references("id")
      .inTable("students")
      .onDelete("CASCADE");

    table.integer("announcement_id")
      .unsigned()
      .references("id")
      .inTable("announcements")
      .onDelete("CASCADE");

    table.string("status").defaultTo("pending"); 
    // pending | attended | missed

    table.boolean("special_requested").defaultTo(false);

    table.text("request_reason");

    table.timestamp("created_at").defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTable("student_announcements");
};
