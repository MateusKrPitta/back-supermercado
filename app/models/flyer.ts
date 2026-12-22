import { FlyerSchema } from '#database/schema'
import { column } from '@adonisjs/lucid/orm'

export default class Flyer extends FlyerSchema {
  @column({
    prepare: (value: any) => (value ? (typeof value === 'string' ? value : JSON.stringify(value)) : null),
    consume: (value: any) => {
      if (!value) return []
      if (typeof value === 'string') {
        try {
          return JSON.parse(value)
        } catch {
          return value
        }
      }
      return value
    },
  })
  declare items: any
}

