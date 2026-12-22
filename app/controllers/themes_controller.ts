import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import Theme from '#models/theme'
import {
  deleteOrphanUploadIfUnused,
  persistDataUrlIfNeeded,
} from '#services/upload_storage_service'

export default class ThemesController {
  async index({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const rawSearch = request.input('q')
    const search = typeof rawSearch === 'string' ? rawSearch.trim() : ''
    const all = request.input('all') === '1' || request.input('all') === 'true'
    const safePage = Math.max(1, Number(request.input('page', 1)) || 1)
    const rawLimit = Number(request.input('limit', 10))
    const safeLimit = Math.min(100, Math.max(1, Number.isFinite(rawLimit) ? rawLimit : 10))

    const query = Theme.query().orderBy('id', 'desc')

    if (user.role !== 'admin') {
      // Cada empresa vê apenas as suas próprias capas e planos de fundo
      if (!user.companyId) {
        return response.ok(
          all
            ? []
            : { meta: { total: 0, perPage: safeLimit, currentPage: safePage, lastPage: 1 }, data: [] }
        )
      }
      query.where('company_id', user.companyId)
    } else if (request.input('companyId')) {
      query.where('company_id', Number(request.input('companyId')))
    }

    if (search) {
      query.where('name', 'like', `%${search}%`)
    }

    if (all) {
      const themes = await query.limit(200)
      return response.ok(themes)
    }

    const paginated = await query.paginate(safePage, safeLimit)
    return response.ok(paginated)
  }

  async store({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const payload = request.only([
      'name',
      'backgroundImage',
      'headerImage',
      'primaryColor',
      'secondaryColor',
      'badgeColor',
      'isDefault',
    ]) as Record<string, any>

    const name = typeof payload.name === 'string' ? payload.name.trim() : ''
    if (!name) {
      return response.badRequest({ message: 'Nome da capa/tema é obrigatório' })
    }

    const companyId = user.role === 'admin' ? null : user.companyId
    if (user.role !== 'admin' && !companyId) {
      return response.forbidden({ message: 'Usuário sem empresa vinculada.' })
    }

    payload.name = name.slice(0, 255)
    payload.companyId = companyId

    if (payload.backgroundImage) {
      payload.backgroundImage = await persistDataUrlIfNeeded(payload.backgroundImage)
    }
    if (payload.headerImage) {
      payload.headerImage = await persistDataUrlIfNeeded(payload.headerImage)
    }

    const theme = await db.transaction(async (trx) => {
      if (payload.isDefault) {
        const resetQuery = Theme.query({ client: trx })
        if (companyId === null) {
          resetQuery.whereNull('company_id')
        } else {
          resetQuery.where('company_id', companyId)
        }
        await resetQuery.update({ isDefault: false })
      }
      return Theme.create(payload, { client: trx })
    })

    return response.created(theme)
  }

  async show({ auth, params, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const theme = await Theme.find(params.id)
    if (!theme) {
      return response.notFound({ message: 'Tema não encontrado' })
    }
    if (user.role !== 'admin' && theme.companyId !== user.companyId) {
      return response.notFound({ message: 'Tema não encontrado' })
    }
    return response.ok(theme)
  }

  async update({ auth, params, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const theme = await Theme.find(params.id)
    if (!theme) {
      return response.notFound({ message: 'Tema não encontrado' })
    }

    if (user.role !== 'admin' && theme.companyId !== user.companyId) {
      return response.notFound({ message: 'Tema não encontrado' })
    }

    const previousBg = theme.backgroundImage
    const previousHeader = theme.headerImage

    const payload = request.only([
      'name',
      'backgroundImage',
      'headerImage',
      'primaryColor',
      'secondaryColor',
      'badgeColor',
      'isDefault',
    ])

    if (typeof payload.name === 'string') {
      payload.name = payload.name.trim().slice(0, 255)
    }
    if (payload.backgroundImage) {
      payload.backgroundImage = await persistDataUrlIfNeeded(payload.backgroundImage)
    }
    if (payload.headerImage) {
      payload.headerImage = await persistDataUrlIfNeeded(payload.headerImage)
    }

    await db.transaction(async (trx) => {
      theme.useTransaction(trx)
      if (payload.isDefault) {
        const resetQuery = Theme.query({ client: trx }).whereNot('id', params.id)
        if (theme.companyId === null) {
          resetQuery.whereNull('company_id')
        } else {
          resetQuery.where('company_id', theme.companyId)
        }
        await resetQuery.update({ isDefault: false })
      }
      theme.merge(payload)
      await theme.save()
    })

    if (previousBg && previousBg !== theme.backgroundImage) {
      void deleteOrphanUploadIfUnused(previousBg)
    }
    if (previousHeader && previousHeader !== theme.headerImage) {
      void deleteOrphanUploadIfUnused(previousHeader)
    }

    return response.ok(theme)
  }

  async destroy({ auth, params, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const theme = await Theme.find(params.id)
    if (!theme) {
      return response.notFound({ message: 'Tema não encontrado' })
    }

    if (user.role !== 'admin' && theme.companyId !== user.companyId) {
      return response.notFound({ message: 'Tema não encontrado' })
    }

    const bg = theme.backgroundImage
    const header = theme.headerImage
    await theme.delete()

    if (bg) void deleteOrphanUploadIfUnused(bg)
    if (header) void deleteOrphanUploadIfUnused(header)

    return response.ok({ message: 'Tema excluído com sucesso' })
  }
}
