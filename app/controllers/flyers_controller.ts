import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import { randomBytes } from 'node:crypto'
import { DateTime } from 'luxon'
import Flyer from '#models/flyer'
import Company from '#models/company'
import Theme from '#models/theme'
import { getPlanConfig } from '#services/plan_limits'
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
    publicSlug: flyer.publicSlug ?? null,
    isPublic: Boolean(flyer.isPublic),
    createdAt: flyer.createdAt,
    updatedAt: flyer.updatedAt,
  }
}

function makeSlug(title: string): string {
  const base = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48)
  const suffix = randomBytes(3).toString('hex')
  return `${base || 'encarte'}-${suffix}`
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

    // Verifica limites e recursos do plano da empresa
    if (user.role !== 'admin' && companyId) {
      const company = await Company.find(companyId)
      if (company) {
        const plan = getPlanConfig(company.planName)

        if (payload.format === 'STORY_1080x1920' && !plan.features.allowStory) {
          return response.forbidden({
            message: `O formato Story está disponível a partir do plano Profissional. Seu plano atual é ${plan.name}.`,
          })
        }

        if (company.maxFlyers && company.maxFlyers > 0) {
          const totalRow = await Flyer.query()
            .where('company_id', companyId)
            .count('* as total')
            .first()
          const totalCount = Number(totalRow?.$extras.total || 0)
          if (totalCount >= company.maxFlyers) {
            return response.forbidden({
              message: `Limite total de encartes do plano atingido (${company.maxFlyers}). Entre em contato com o administrador para ampliar seu plano.`,
            })
          }
        } else if (plan.maxFlyersPerWeek && plan.maxFlyersPerWeek > 0) {
          const sevenDaysAgo = DateTime.now().minus({ days: 7 }).toSQL()
          const weekRow = await Flyer.query()
            .where('company_id', companyId)
            .where('created_at', '>=', sevenDaysAgo!)
            .count('* as total')
            .first()
          const weekCount = Number(weekRow?.$extras.total || 0)
          if (weekCount >= plan.maxFlyersPerWeek) {
            return response.forbidden({
              message: `Limite semanal do plano ${plan.name} atingido (${plan.maxFlyersPerWeek} encartes por semana). Faça upgrade para o plano Profissional ou Premium.`,
            })
          }
        }
      }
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

  async publishPublic({ auth, params, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const query = Flyer.query().where('id', params.id)
    if (user.role !== 'admin') {
      query.where('company_id', user.companyId ?? -1)
    }

    const flyer = await query.first()
    if (!flyer) {
      return response.notFound({ message: 'Encarte não encontrado' })
    }

    const nextPublic =
      request.input('isPublic') !== undefined ? Boolean(request.input('isPublic')) : true

    if (nextPublic && user.role !== 'admin' && user.companyId) {
      const company = await Company.find(user.companyId)
      if (company) {
        const plan = getPlanConfig(company.planName)
        if (!plan.features.allowPublicLink) {
          return response.forbidden({
            message: `Link Público e QR Code estão disponíveis a partir do plano Profissional. Seu plano atual é ${plan.name}.`,
          })
        }
      }
    }

    if (nextPublic && !flyer.publicSlug) {
      flyer.publicSlug = makeSlug(flyer.title)
    }
    flyer.isPublic = nextPublic
    await flyer.save()

    return response.ok({
      id: flyer.id,
      isPublic: Boolean(flyer.isPublic),
      publicSlug: flyer.publicSlug,
    })
  }

  async showPublic({ params, response }: HttpContext) {
    const slug = String(params.slug || '').trim()
    if (!slug) {
      return response.notFound({ message: 'Encarte não encontrado' })
    }

    const flyer = await Flyer.query()
      .where('public_slug', slug)
      .where('is_public', true)
      .first()

    if (!flyer) {
      return response.notFound({ message: 'Encarte público não encontrado ou desativado.' })
    }

    const [company, theme] = await Promise.all([
      flyer.companyId ? Company.find(flyer.companyId) : Promise.resolve(null),
      flyer.themeId ? Theme.find(flyer.themeId) : Promise.resolve(null),
    ])

    let parsedItems = flyer.items
    if (typeof parsedItems === 'string') {
      try {
        parsedItems = JSON.parse(parsedItems)
      } catch {
        parsedItems = []
      }
    }

    return response.ok({
      flyer: {
        id: flyer.id,
        title: flyer.title,
        format: flyer.format,
        marketName: flyer.marketName,
        validityText: flyer.validityText,
        serviceBadge: flyer.serviceBadge,
        whatsapp: flyer.whatsapp || company?.whatsapp || '',
        businessHours: flyer.businessHours || company?.businessHours || '',
        address: flyer.address || company?.address || '',
        items: Array.isArray(parsedItems) ? parsedItems : [],
        publicSlug: flyer.publicSlug,
        updatedAt: flyer.updatedAt,
      },
      company: company
        ? {
            name: company.name,
            logoUrl: company.logoUrl,
            whatsapp: company.whatsapp,
            address: company.address,
            businessHours: company.businessHours,
          }
        : null,
      theme: theme
        ? {
            primaryColor: theme.primaryColor,
            secondaryColor: theme.secondaryColor,
            badgeColor: theme.badgeColor,
          }
        : null,
    })
  }
}
