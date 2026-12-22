import { CompanySchema } from '#database/schema'
import { column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import User from '#models/user'
import Flyer from '#models/flyer'
import Product from '#models/product'
import Theme from '#models/theme'

export default class Company extends CompanySchema {
  @column({
    consume: (value: any) => Boolean(value),
  })
  declare isActive: boolean

  get isExpired(): boolean {
    if (!this.expiresAt) return false
    const exp =
      typeof this.expiresAt === 'string'
        ? DateTime.fromISO(this.expiresAt)
        : DateTime.isDateTime(this.expiresAt)
        ? this.expiresAt
        : null
    if (!exp || !exp.isValid) return false
    return exp.endOf('day') < DateTime.now()
  }

  @hasMany(() => User)
  declare users: HasMany<typeof User>

  @hasMany(() => Flyer)
  declare flyers: HasMany<typeof Flyer>

  @hasMany(() => Product)
  declare products: HasMany<typeof Product>

  @hasMany(() => Theme)
  declare themes: HasMany<typeof Theme>
}
