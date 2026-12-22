import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import Company from '#models/company'
import User from '#models/user'
import Flyer from '#models/flyer'
import Product from '#models/product'
import Theme from '#models/theme'
import { serializeCompany, serializeUser } from '#services/auth_serializer'
import {
  deleteOrphanUploadIfUnused,
  persistDataUrlIfNeeded,
} from '#services/upload_storage_service'

export default class AdminCompaniesController {
  async dashboard({ response }: HttpContext) {
    const [
      totalCompaniesRow,
      activeCompaniesRow,
      totalFlyersRow,
      totalProductsRow,
      totalThemesRow,
      recentCompanies,
    ] = await Promise.all([
      Company.query().count('* as total').first(),
      Company.query().where('is_active', true).count('* as total').first(),
      Flyer.query().count('* as total').first(),
      Product.query().count('* as total').first(),
      Theme.query().count('* as total').first(),
      Company.query().orderBy('created_at', 'desc').limit(5),
    ])

    const totalCompanies = Number(totalCompaniesRow?.$extras.total || 0)
    const activeCompanies = Number(activeCompaniesRow?.$extras.total || 0)
    const allWithExpiry = await Company.query().whereNotNull('expires_at')
    const expiredCompanies = allWithExpiry.filter((c) => c.isExpired).length

    return response.ok({
      stats: {
        totalCompanies,
        activeCompanies,
        inactiveCompanies: Math.max(0, totalCompanies - activeCompanies),
        expiredCompanies,
        totalFlyers: Number(totalFlyersRow?.$extras.total || 0),
        totalProducts: Number(totalProductsRow?.$extras.total || 0),
        totalThemes: Number(totalThemesRow?.$extras.total || 0),
      },
      recentCompanies: recentCompanies.map(serializeCompany),
    })
  }

  async index({ request, response }: HttpContext) {
    const rawSearch = request.input('q')
    const search = typeof rawSearch === 'string' ? rawSearch.trim() : ''
    const status = request.input('status', 'all')
    const safePage = Math.max(1, Number(request.input('page', 1)) || 1)
    const rawLimit = Number(request.input('limit', 12))
    const safeLimit = Math.min(100, Math.max(1, Number.isFinite(rawLimit) ? rawLimit : 12))

    const query = Company.query()
      .preload('users', (userQuery) => {
        userQuery.orderBy('id', 'asc')
      })
      .withCount('flyers')
      .withCount('products')
      .withCount('themes')
      .orderBy('id', 'desc')

    if (search) {
      query.where((builder) => {
        builder
          .where('name', 'like', `%${search}%`)
          .orWhere('document', 'like', `%${search}%`)
          .orWhere('whatsapp', 'like', `%${search}%`)
          .orWhereHas('users', (userBuilder) => {
            userBuilder
              .where('email', 'like', `%${search}%`)
              .orWhere('full_name', 'like', `%${search}%`)
          })
      })
    }

    if (status === 'active') {
      query.where('is_active', true)
    } else if (status === 'inactive') {
      query.where('is_active', false)
    }

    const paginated = await query.paginate(safePage, safeLimit)

    const data = paginated.all().map((company) => {
      const primaryUser = company.users?.[0] || null
      return {
        ...serializeCompany(company),
        primaryUser: primaryUser ? serializeUser(primaryUser) : null,
        counts: {
          flyers: Number(company.$extras.flyers_count || 0),
          products: Number(company.$extras.products_count || 0),
          themes: Number(company.$extras.themes_count || 0),
        },
      }
    })

    return response.ok({
      meta: paginated.getMeta(),
      data,
    })
  }

  async store({ request, response }: HttpContext) {
    const name = String(request.input('name') || '').trim()
    const email = String(request.input('email') || '')
      .trim()
      .toLowerCase()
    const password = String(request.input('password') || '')
    const ownerName = String(request.input('ownerName') || name).trim()

    if (!name) {
      return response.badRequest({ message: 'Nome da empresa é obrigatório.' })
    }
    if (!email || !email.includes('@')) {
      return response.badRequest({ message: 'E-mail de acesso válido é obrigatório.' })
    }
    if (password.length < 6) {
      return response.badRequest({ message: 'A senha inicial deve ter pelo menos 6 caracteres.' })
    }

    const existingUser = await User.findBy('email', email)
    if (existingUser) {
      return response.conflict({
        message: 'Já existe uma conta cadastrada com este e-mail.',
      })
    }

    const rawLogo = request.input('logoUrl')
    const logoUrl =
      typeof rawLogo === 'string' && rawLogo.trim()
        ? (await persistDataUrlIfNeeded(rawLogo)) || rawLogo
        : null

    const result = await db.transaction(async (trx) => {
      const company = await Company.create(
        {
          name: name.slice(0, 180),
          document:
            typeof request.input('document') === 'string' && request.input('document').trim()
              ? request.input('document').trim().slice(0, 40)
              : null,
          logoUrl,
          whatsapp:
            typeof request.input('whatsapp') === 'string' && request.input('whatsapp').trim()
              ? request.input('whatsapp').trim().slice(0, 40)
              : null,
          address:
            typeof request.input('address') === 'string' && request.input('address').trim()
              ? request.input('address').trim().slice(0, 255)
              : null,
          businessHours:
            typeof request.input('businessHours') === 'string' &&
            request.input('businessHours').trim()
              ? request.input('businessHours').trim().slice(0, 120)
              : null,
          serviceBadge:
            typeof request.input('serviceBadge') === 'string' &&
            request.input('serviceBadge').trim()
              ? request.input('serviceBadge').trim().slice(0, 120)
              : null,
          planName:
            typeof request.input('planName') === 'string' && request.input('planName').trim()
              ? request.input('planName').trim().slice(0, 60)
              : 'Mensal',
          expiresAt: (() => {
            const raw = request.input('expiresAt')
            if (typeof raw !== 'string' || !raw.trim()) return null
            const parsed = DateTime.fromISO(raw.trim())
            return parsed.isValid ? parsed.endOf('day') : null
          })(),
          maxFlyers: (() => {
            const raw = request.input('maxFlyers')
            if (raw === null || raw === undefined || raw === '') return null
            const num = Number(raw)
            return Number.isFinite(num) && num > 0 ? Math.floor(num) : null
          })(),
          isActive: request.input('isActive') !== false,
        },
        { client: trx }
      )

      const user = await User.create(
        {
          fullName: ownerName.slice(0, 120),
          email,
          password,
          role: 'company',
          companyId: company.id,
          isActive: company.isActive,
        },
        { client: trx }
      )

      return { company, user }
    })

    return response.created({
      ...serializeCompany(result.company),
      primaryUser: serializeUser(result.user),
      counts: { flyers: 0, products: 0, themes: 0 },
    })
  }

  async show({ params, response }: HttpContext) {
    const company = await Company.query()
      .where('id', params.id)
      .preload('users', (userQuery) => userQuery.orderBy('id', 'asc'))
      .withCount('flyers')
      .withCount('products')
      .withCount('themes')
      .first()

    if (!company) {
      return response.notFound({ message: 'Empresa não encontrada.' })
    }

    return response.ok({
      ...serializeCompany(company),
      primaryUser: company.users?.[0] ? serializeUser(company.users[0]) : null,
      users: company.users.map(serializeUser),
      counts: {
        flyers: Number(company.$extras.flyers_count || 0),
        products: Number(company.$extras.products_count || 0),
        themes: Number(company.$extras.themes_count || 0),
      },
    })
  }

  async update({ params, request, response }: HttpContext) {
    const company = await Company.query()
      .where('id', params.id)
      .preload('users', (userQuery) => userQuery.orderBy('id', 'asc'))
      .first()

    if (!company) {
      return response.notFound({ message: 'Empresa não encontrada.' })
    }

    const previousLogo = company.logoUrl

    if (typeof request.input('name') === 'string' && request.input('name').trim()) {
      company.name = request.input('name').trim().slice(0, 180)
    }
    if (request.input('document') !== undefined) {
      const val = request.input('document')
      company.document = typeof val === 'string' && val.trim() ? val.trim().slice(0, 40) : null
    }
    if (request.input('whatsapp') !== undefined) {
      const val = request.input('whatsapp')
      company.whatsapp = typeof val === 'string' && val.trim() ? val.trim().slice(0, 40) : null
    }
    if (request.input('address') !== undefined) {
      const val = request.input('address')
      company.address = typeof val === 'string' && val.trim() ? val.trim().slice(0, 255) : null
    }
    if (request.input('businessHours') !== undefined) {
      const val = request.input('businessHours')
      company.businessHours =
        typeof val === 'string' && val.trim() ? val.trim().slice(0, 120) : null
    }
    if (request.input('serviceBadge') !== undefined) {
      const val = request.input('serviceBadge')
      company.serviceBadge =
        typeof val === 'string' && val.trim() ? val.trim().slice(0, 120) : null
    }
    if (request.input('logoUrl') !== undefined) {
      const val = request.input('logoUrl')
      if (typeof val === 'string' && val.trim()) {
        company.logoUrl = (await persistDataUrlIfNeeded(val)) || val
      } else {
        company.logoUrl = null
      }
    }
    if (request.input('isActive') !== undefined) {
      company.isActive = Boolean(request.input('isActive'))
    }
    if (request.input('planName') !== undefined) {
      const val = request.input('planName')
      company.planName = typeof val === 'string' && val.trim() ? val.trim().slice(0, 60) : 'Mensal'
    }
    if (request.input('expiresAt') !== undefined) {
      const val = request.input('expiresAt')
      if (typeof val === 'string' && val.trim()) {
        const parsed = DateTime.fromISO(val.trim())
        company.expiresAt = parsed.isValid ? parsed.endOf('day') : null
      } else {
        company.expiresAt = null
      }
    }
    if (request.input('maxFlyers') !== undefined) {
      const val = request.input('maxFlyers')
      if (val === null || val === '') {
        company.maxFlyers = null
      } else {
        const num = Number(val)
        company.maxFlyers = Number.isFinite(num) && num > 0 ? Math.floor(num) : null
      }
    }

    const primaryUser = company.users?.[0] || null
    const emailRaw = request.input('email')
    const ownerName = request.input('ownerName')

    if (primaryUser) {
      if (typeof emailRaw === 'string' && emailRaw.trim()) {
        const normalizedEmail = emailRaw.trim().toLowerCase()
        if (normalizedEmail !== primaryUser.email) {
          const existing = await User.query()
            .where('email', normalizedEmail)
            .whereNot('id', primaryUser.id)
            .first()
          if (existing) {
            return response.conflict({
              message: 'Este e-mail já está em uso por outra conta.',
            })
          }
          primaryUser.email = normalizedEmail
        }
      }
      if (typeof ownerName === 'string' && ownerName.trim()) {
        primaryUser.fullName = ownerName.trim().slice(0, 120)
      }
      if (request.input('isActive') !== undefined) {
        primaryUser.isActive = company.isActive
      }
    }

    await db.transaction(async (trx) => {
      company.useTransaction(trx)
      await company.save()

      if (primaryUser) {
        primaryUser.useTransaction(trx)
        await primaryUser.save()
      }

      if (!company.isActive) {
        const userIds = company.users.map((u) => u.id)
        if (userIds.length > 0) {
          await trx.from('auth_access_tokens').whereIn('tokenable_id', userIds).delete()
        }
      }
    })

    if (previousLogo && previousLogo !== company.logoUrl) {
      void deleteOrphanUploadIfUnused(previousLogo)
    }

    return response.ok({
      ...serializeCompany(company),
      primaryUser: primaryUser ? serializeUser(primaryUser) : null,
    })
  }

  async resetPassword({ params, request, response }: HttpContext) {
    const newPassword = String(request.input('password') || '')
    if (newPassword.length < 6) {
      return response.badRequest({
        message: 'A nova senha deve ter pelo menos 6 caracteres.',
      })
    }

    const company = await Company.query()
      .where('id', params.id)
      .preload('users', (userQuery) => userQuery.orderBy('id', 'asc'))
      .first()

    if (!company) {
      return response.notFound({ message: 'Empresa não encontrada.' })
    }

    const primaryUser = company.users?.[0]
    if (!primaryUser) {
      return response.notFound({ message: 'Usuário principal desta empresa não encontrado.' })
    }

    primaryUser.password = newPassword
    await primaryUser.save()

    // Revoga tokens antigos para forçar novo login com a nova senha
    await db.from('auth_access_tokens').where('tokenable_id', primaryUser.id).delete()

    return response.ok({
      message: 'Senha redefinida com sucesso.',
    })
  }

  async destroy({ params, response }: HttpContext) {
    const company = await Company.find(params.id)
    if (!company) {
      return response.notFound({ message: 'Empresa não encontrada.' })
    }

    const logoUrl = company.logoUrl
    await company.delete()

    if (logoUrl) {
      void deleteOrphanUploadIfUnused(logoUrl)
    }

    return response.ok({
      message: 'Empresa removida com sucesso.',
    })
  }
}
