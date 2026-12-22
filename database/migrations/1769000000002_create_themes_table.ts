import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'themes'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('name', 255).notNullable()
      table.text('background_image').nullable()
      table.text('header_image').nullable()
      table.string('primary_color', 50).defaultTo('#ea580c') // Laranja promocional
      table.string('secondary_color', 50).defaultTo('#1e3a8a') // Azul preço
      table.string('badge_color', 50).defaultTo('#f97316')
      table.boolean('is_default').defaultTo(false)

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
