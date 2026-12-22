import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    // 1. Garante updated_at preenchido nos encartes antigos para permitir ORDER BY indexado sem COALESCE
    this.defer(async (db) => {
      await db.rawQuery(
        'UPDATE flyers SET updated_at = created_at WHERE updated_at IS NULL'
      )
    })

    // 2. Índices para acelerar listagens, filtros por categoria e ordenação cronológica
    this.schema.alterTable('products', (table) => {
      table.index(['category', 'id'], 'idx_products_category_id')
      table.index(['name'], 'idx_products_name')
    })

    this.schema.alterTable('flyers', (table) => {
      table.index(['updated_at', 'id'], 'idx_flyers_updated_id')
      table.index(['created_at', 'id'], 'idx_flyers_created_id')
      table.index(['theme_id'], 'idx_flyers_theme_id')
      table.index(['format'], 'idx_flyers_format')
    })

    this.schema.alterTable('themes', (table) => {
      table.index(['is_default'], 'idx_themes_is_default')
    })
  }

  async down() {
    this.schema.alterTable('products', (table) => {
      table.dropIndex(['category', 'id'], 'idx_products_category_id')
      table.dropIndex(['name'], 'idx_products_name')
    })

    this.schema.alterTable('flyers', (table) => {
      table.dropIndex(['updated_at', 'id'], 'idx_flyers_updated_id')
      table.dropIndex(['created_at', 'id'], 'idx_flyers_created_id')
      table.dropIndex(['theme_id'], 'idx_flyers_theme_id')
      table.dropIndex(['format'], 'idx_flyers_format')
    })

    this.schema.alterTable('themes', (table) => {
      table.dropIndex(['is_default'], 'idx_themes_is_default')
    })
  }
}
