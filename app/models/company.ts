import { CompanySchema } from '#database/schema'
import { column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import Flyer from '#models/flyer'
import Product from '#models/product'
import Theme from '#models/theme'

export default class Company extends CompanySchema {
  @column({
    consume: (value: any) => Boolean(value),
  })
  declare isActive: boolean

  @hasMany(() => User)
  declare users: HasMany<typeof User>

  @hasMany(() => Flyer)
  declare flyers: HasMany<typeof Flyer>

  @hasMany(() => Product)
  declare products: HasMany<typeof Product>

  @hasMany(() => Theme)
  declare themes: HasMany<typeof Theme>
}
