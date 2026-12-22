import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'flyers'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('title', 255).notNullable()
      table.string('format', 50).defaultTo('POST_1080x1350') // 'POST_1080x1350' | 'STORY_1080x1920'
      table.integer('theme_id').unsigned().references('id').inTable('themes').onDelete('SET NULL').nullable()

      // Cabeçalho customizado
      table.string('market_name', 255).defaultTo('FAROS SUPERMERCADO')
      table.string('validity_text', 255).defaultTo('QUINTA - SÁBADO | 08/10 - 10/10')
      table.string('service_badge', 255).defaultTo('Entregamos as suas compras!')
      table.text('custom_background').nullable()
      table.text('custom_header_image').nullable()

      // Rodapé
      table.string('whatsapp', 100).defaultTo('(67) 99881 - 3200')
      table.string('business_hours', 100).defaultTo('Todos os dias das 06h às 20h')
      table.string('address', 255).defaultTo('Av. Antônio Joaquim de Moura Andrade, 480')

      // Grid e itens (Array JSON com product_id, name, image_url, price, position)
      table.json('items').nullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
