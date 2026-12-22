import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('users', (table) => {
      table.string('role', 32).notNullable().defaultTo('company')
      table
        .integer('company_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('companies')
        .onDelete('CASCADE')
      table.boolean('is_active').notNullable().defaultTo(true)

      table.index(['company_id'], 'idx_users_company_id')
      table.index(['role'], 'idx_users_role')
    })

    this.schema.alterTable('flyers', (table) => {
      table
        .integer('company_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('companies')
        .onDelete('CASCADE')

      table.index(['company_id'], 'idx_flyers_company_id')
    })

    this.schema.alterTable('products', (table) => {
      table
        .integer('company_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('companies')
        .onDelete('CASCADE')

      table.index(['company_id'], 'idx_products_company_id')
    })

    this.schema.alterTable('themes', (table) => {
      table
        .integer('company_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('companies')
        .onDelete('CASCADE')

      table.index(['company_id'], 'idx_themes_company_id')
    })
  }

  async down() {
    this.schema.alterTable('themes', (table) => {
      table.dropIndex(['company_id'], 'idx_themes_company_id')
      table.dropColumn('company_id')
    })

    this.schema.alterTable('products', (table) => {
      table.dropIndex(['company_id'], 'idx_products_company_id')
      table.dropColumn('company_id')
    })

    this.schema.alterTable('flyers', (table) => {
      table.dropIndex(['company_id'], 'idx_flyers_company_id')
      table.dropColumn('company_id')
    })

    this.schema.alterTable('users', (table) => {
      table.dropIndex(['company_id'], 'idx_users_company_id')
      table.dropIndex(['role'], 'idx_users_role')
      table.dropColumn('is_active')
      table.dropColumn('company_id')
      table.dropColumn('role')
    })
  }
}
