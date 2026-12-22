import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'companies'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('name').notNullable()
      table.string('document').nullable()
      table.text('logo_url').nullable()
      table.string('whatsapp').nullable()
      table.string('address').nullable()
      table.string('business_hours').nullable()
      table.string('service_badge').nullable()
      table.boolean('is_active').notNullable().defaultTo(true)

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.index(['is_active'], 'idx_companies_is_active')
      table.index(['name'], 'idx_companies_name')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
