import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import Flyer from '#models/flyer'
import {
  deleteOrphanUploadIfUnused,
  persistDataUrlIfNeeded,
} from '#services/upload_storage_service'

function toFlyerSummary(flyer: Flyer) {
  const itemsArray = Array.isArray(flyer.items) ? flyer.items : []
  let isGroup = false
  let totalSlides = 1
  let hasFeaturedCard = false
  let featuredCardSize: string | undefined

  if (typeof flyer.serviceBadge === 'string' && flyer.serviceBadge.startsWith('{')) {
    try {
      const parsed = JSON.parse(flyer.serviceBadge)
      if (parsed.isGroup || parsed.isCarousel) isGroup = true
      if (typeof parsed.totalSlides === 'number') totalSlides = parsed.totalSlides
      else if (Array.isArray(parsed.slides)) totalSlides = parsed.slides.length
      if (parsed.hasFeaturedCard) hasFeaturedCard = true
      if (parsed.featuredCardSize) featuredCardSize = parsed.featuredCardSize
    } catch {}
  }

  return {
    id: flyer.id,
    title: flyer.title,
    format: flyer.format,
    themeId: flyer.themeId,
    marketName: flyer.marketName,
    validityText: flyer.validityText,
    itemsCount: itemsArray.length,
    isGroup,
    totalSlides,
    hasFeaturedCard,
    featuredCardSize,
    createdAt: flyer.createdAt,
    updatedAt: flyer.updatedAt,
  }
}

export default class FlyersController {
  async index({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const full = request.input('full') === '1' || request.input('full') === 'true'
    const summaryParam = request.input('summary')
    const useSummary =
      summaryParam === '0' || summaryParam === 'false' ? false : !full
    const all = request.input('all') === '1' || request.input('all') === 'true'
    const safePage = Math.max(1, Number(request.input('page', 1)) || 1)
    const rawLimit = Number(request.input('limit', 10))
    const safeLimit = Math.min(100, Math.max(1, Number.isFinite(rawLimit) ? rawLimit : 10))
    const rawSearch = request.input('q')
    const search = typeof rawSearch === 'string' ? rawSearch.trim() : ''
    const sort = request.input('sort', 'latest')

    const query = Flyer.query()

    if (user.role !== 'admin') {
      if (!user.companyId) {
        return response.ok(all ? [] : { meta: { total: 0, perPage: safeLimit, currentPage: safePage, lastPage: 1 }, data: [] })
      }
      query.where('company_id', user.companyId)
    } else if (request.input('companyId')) {
      query.where('company_id', Number(request.input('companyId')))
    }

    if (sort === 'created_desc') {
      query.orderBy('created_at', 'desc').orderBy('id', 'desc')
    } else if (sort === 'created_asc') {
      query.orderBy('created_at', 'asc').orderBy('id', 'asc')
    } else if (sort === 'title') {
      query.orderBy('title', 'asc').orderBy('id', 'desc')
    } else {
      query.orderBy('updated_at', 'desc').orderBy('id', 'desc')
    }

    if (search) {
      query.where((builder) => {
        builder
          .where('title', 'like', `%${search}%`)
          .orWhere('validity_text', 'like', `%${search}%`)
          .orWhere('market_name', 'like', `%${search}%`)
      })
    }

    if (all) {
      const flyers = await query.limit(200)
      return response.ok(useSummary ? flyers.map(toFlyerSummary) : flyers)
    }

    const paginated = await query.paginate(safePage, safeLimit)
    if (useSummary) {
      return response.ok({
        meta: paginated.getMeta(),
        data: paginated.all().map(toFlyerSummary),
      })
    }

    return response.ok(paginated)
  }

  async store({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const payload = request.only([
      'title',
      'format',
      'themeId',
      'marketName',
      'validityText',
      'serviceBadge',
      'customBackground',
      'customHeaderImage',
      'whatsapp',
      'businessHours',
      'address',
      'items',
    ]) as Record<string, any>

    const title = typeof payload.title === 'string' ? payload.title.trim() : ''
    if (!title) {
      return response.badRequest({ message: 'Título do encarte é obrigatório' })
    }

    const companyId =
      user.role === 'admin' ? (request.input('companyId') ? Number(request.input('companyId')) : null) : user.companyId

    if (user.role !== 'admin' && !companyId) {
      return response.forbidden({ message: 'Usuário sem empresa vinculada.' })
    }

    payload.companyId = companyId
    payload.title = title.slice(0, 255)
    if (payload.customBackground) {
      payload.customBackground = await persistDataUrlIfNeeded(payload.customBackground)
    }
    if (payload.customHeaderImage) {
      payload.customHeaderImage = await persistDataUrlIfNeeded(payload.customHeaderImage)
    }

    if (payload.items && typeof payload.items !== 'string') {
      payload.items = JSON.stringify(payload.items)
    }

    const flyer = await Flyer.create(payload)
    if (typeof flyer.items === 'string') {
      try {
        flyer.items = JSON.parse(flyer.items)
      } catch {}
    }
    return response.created(flyer)
  }

  async show({ auth, params, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const query = Flyer.query().where('id', params.id)
    if (user.role !== 'admin') {
      query.where('company_id', user.companyId ?? -1)
    }

    const flyer = await query.first()
    if (!flyer) {
      return response.notFound({ message: 'Encarte não encontrado' })
    }
    return response.ok(flyer)
  }

  async update({ auth, params, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const query = Flyer.query().where('id', params.id)
    if (user.role !== 'admin') {
      query.where('company_id', user.companyId ?? -1)
    }

    const flyer = await query.first()
    if (!flyer) {
      return response.notFound({ message: 'Encarte não encontrado' })
    }

    const previousBg = flyer.customBackground
    const previousHeader = flyer.customHeaderImage

    const payload = request.only([
      'title',
      'format',
      'themeId',
      'marketName',
      'validityText',
      'serviceBadge',
      'customBackground',
      'customHeaderImage',
      'whatsapp',
      'businessHours',
      'address',
      'items',
    ])

    if (typeof payload.title === 'string') {
      payload.title = payload.title.trim().slice(0, 255)
    }
    if (payload.customBackground) {
      payload.customBackground = await persistDataUrlIfNeeded(payload.customBackground)
    }
    if (payload.customHeaderImage) {
      payload.customHeaderImage = await persistDataUrlIfNeeded(payload.customHeaderImage)
    }

    if (payload.items && typeof payload.items !== 'string') {
      payload.items = JSON.stringify(payload.items)
    }

    flyer.merge(payload)
    await flyer.save()

    if (previousBg && previousBg !== flyer.customBackground) {
      void deleteOrphanUploadIfUnused(previousBg)
    }
    if (previousHeader && previousHeader !== flyer.customHeaderImage) {
      void deleteOrphanUploadIfUnused(previousHeader)
    }

    if (typeof flyer.items === 'string') {
      try {
        flyer.items = JSON.parse(flyer.items)
      } catch {}
    }

    return response.ok(flyer)
  }

  async destroy({ auth, params, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const query = Flyer.query().where('id', params.id)
    if (user.role !== 'admin') {
      query.where('company_id', user.companyId ?? -1)
    }

    const flyer = await query.first()
    if (!flyer) {
      return response.notFound({ message: 'Encarte não encontrado' })
    }

    const bg = flyer.customBackground
    const header = flyer.customHeaderImage
    await flyer.delete()

    if (bg) void deleteOrphanUploadIfUnused(bg)
    if (header) void deleteOrphanUploadIfUnused(header)

    return response.ok({ message: 'Encarte excluído com sucesso' })
  }

  async duplicate({ auth, params, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const query = Flyer.query().where('id', params.id)
    if (user.role !== 'admin') {
      query.where('company_id', user.companyId ?? -1)
    }

    const original = await query.first()
    if (!original) {
      return response.notFound({ message: 'Encarte não encontrado' })
    }

    const duplicateTitle = `${original.title} (Cópia)`.slice(0, 255)
    let duplicateServiceBadge = original.serviceBadge

    if (duplicateServiceBadge && typeof duplicateServiceBadge === 'string' && duplicateServiceBadge.startsWith('{')) {
      try {
        const parsed = JSON.parse(duplicateServiceBadge)
        if (Array.isArray(parsed.slides)) {
          parsed.slides = parsed.slides.map((s: any, idx: number) => ({
            ...s,
            id: undefined,
            title:
              idx === 0
                ? duplicateTitle
                : s.title
                ? s.title.replace(original.title, duplicateTitle)
                : `${duplicateTitle} - Camada ${idx + 1}`,
          }))
        }
        duplicateServiceBadge = JSON.stringify(parsed)
      } catch {}
    }

    let duplicateItems = original.items
    if (duplicateItems && typeof duplicateItems === 'object') {
      try {
        duplicateItems = JSON.parse(JSON.stringify(duplicateItems))
      } catch {}
    }

    const duplicate = await db.transaction(async (trx) => {
      const created = await Flyer.create(
        {
          companyId: original.companyId,
          title: duplicateTitle,
          format: original.format,
          themeId: original.themeId,
          marketName: original.marketName,
          validityText: original.validityText,
          serviceBadge: duplicateServiceBadge,
          customBackground: original.customBackground,
          customHeaderImage: original.customHeaderImage,
          whatsapp: original.whatsapp,
          businessHours: original.businessHours,
          address: original.address,
          items: duplicateItems,
        },
        { client: trx }
      )

      if (duplicateServiceBadge && typeof duplicateServiceBadge === 'string' && duplicateServiceBadge.startsWith('{')) {
        try {
          const parsed = JSON.parse(duplicateServiceBadge)
          if (Array.isArray(parsed.slides)) {
            parsed.slides = parsed.slides.map((s: any) => ({
              ...s,
              id: created.id,
            }))
            created.serviceBadge = JSON.stringify(parsed)
            created.useTransaction(trx)
            await created.save()
          }
        } catch {}
      }

      return created
    })

    return response.created(duplicate)
  }
}
