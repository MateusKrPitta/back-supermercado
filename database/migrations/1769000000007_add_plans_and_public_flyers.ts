import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('companies', (table) => {
      table.string('plan_name', 60).nullable().defaultTo('Mensal')
      table.timestamp('expires_at').nullable()
      table.integer('max_flyers').nullable()
    })

    this.schema.alterTable('flyers', (table) => {
      table.string('public_slug', 80).nullable().unique()
      table.boolean('is_public').notNullable().defaultTo(false)
    })
  }

  async down() {
    this.schema.alterTable('companies', (table) => {
      table.dropColumn('plan_name')
      table.dropColumn('expires_at')
      table.dropColumn('max_flyers')
    })

    this.schema.alterTable('flyers', (table) => {
      table.dropColumn('public_slug')
      table.dropColumn('is_public')
    })
  }
}
