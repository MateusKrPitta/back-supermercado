import type { HttpContext } from '@adonisjs/core/http'
import hash from '@adonisjs/core/services/hash'
import { DateTime } from 'luxon'
import Company from '#models/company'
import User from '#models/user'
import Flyer from '#models/flyer'
import Product from '#models/product'
import { serializeCompany, serializeUser } from '#services/auth_serializer'
import {
  deleteOrphanUploadIfUnused,
  persistDataUrlIfNeeded,
} from '#services/upload_storage_service'

export default class ProfileController {
  async show({ auth, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const company = user.companyId ? await Company.find(user.companyId) : null

    let usage: { flyersLast7Days: number; totalFlyers: number; ownProducts: number } | null = null
    if (company) {
      const sevenDaysAgo = DateTime.now().minus({ days: 7 }).toSQL()
      const [weekRow, totalFlyersRow, ownProductsRow] = await Promise.all([
        Flyer.query()
          .where('company_id', company.id)
          .where('created_at', '>=', sevenDaysAgo!)
          .count('* as total')
          .first(),
        Flyer.query().where('company_id', company.id).count('* as total').first(),
        Product.query().where('company_id', company.id).count('* as total').first(),
      ])
      usage = {
        flyersLast7Days: Number(weekRow?.$extras.total || 0),
        totalFlyers: Number(totalFlyersRow?.$extras.total || 0),
        ownProducts: Number(ownProductsRow?.$extras.total || 0),
      }
    }

    return response.ok({
      user: serializeUser(user),
      company: company ? serializeCompany(company) : null,
      usage,
    })
  }

  async update({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()

    const fullName = request.input('fullName')
    const emailRaw = request.input('email')

    if (typeof emailRaw === 'string' && emailRaw.trim()) {
      const normalizedEmail = emailRaw.trim().toLowerCase()
      if (normalizedEmail !== user.email) {
        const existing = await User.query()
          .where('email', normalizedEmail)
          .whereNot('id', user.id)
          .first()
        if (existing) {
          return response.conflict({
            message: 'Este e-mail já está em uso por outra conta.',
          })
        }
        user.email = normalizedEmail
      }
    }

    if (typeof fullName === 'string') {
      user.fullName = fullName.trim().slice(0, 120) || null
    }

    await user.save()

    let company: Company | null = null
    if (user.companyId) {
      company = await Company.find(user.companyId)
      if (company) {
        const companyPayload = request.input('company') || request.only([
          'name',
          'document',
          'logoUrl',
          'whatsapp',
          'address',
          'businessHours',
          'serviceBadge',
        ])

        const previousLogo = company.logoUrl

        if (typeof companyPayload.name === 'string' && companyPayload.name.trim()) {
          company.name = companyPayload.name.trim().slice(0, 180)
        }
        if (companyPayload.document !== undefined) {
          company.document =
            typeof companyPayload.document === 'string' && companyPayload.document.trim()
              ? companyPayload.document.trim().slice(0, 40)
              : null
        }
        if (companyPayload.whatsapp !== undefined) {
          company.whatsapp =
            typeof companyPayload.whatsapp === 'string' && companyPayload.whatsapp.trim()
              ? companyPayload.whatsapp.trim().slice(0, 40)
              : null
        }
        if (companyPayload.address !== undefined) {
          company.address =
            typeof companyPayload.address === 'string' && companyPayload.address.trim()
              ? companyPayload.address.trim().slice(0, 255)
              : null
        }
        if (companyPayload.businessHours !== undefined) {
          company.businessHours =
            typeof companyPayload.businessHours === 'string' && companyPayload.businessHours.trim()
              ? companyPayload.businessHours.trim().slice(0, 120)
              : null
        }
        if (companyPayload.serviceBadge !== undefined) {
          company.serviceBadge =
            typeof companyPayload.serviceBadge === 'string' && companyPayload.serviceBadge.trim()
              ? companyPayload.serviceBadge.trim().slice(0, 120)
              : null
        }
        if (companyPayload.logoUrl !== undefined) {
          if (typeof companyPayload.logoUrl === 'string' && companyPayload.logoUrl.trim()) {
            company.logoUrl =
              (await persistDataUrlIfNeeded(companyPayload.logoUrl)) || companyPayload.logoUrl
          } else {
            company.logoUrl = null
          }
        }

        await company.save()

        if (previousLogo && previousLogo !== company.logoUrl) {
          void deleteOrphanUploadIfUnused(previousLogo)
        }
      }
    }

    return response.ok({
      message: 'Perfil atualizado com sucesso.',
      user: serializeUser(user),
      company: company ? serializeCompany(company) : null,
    })
  }

  async updatePassword({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const currentPassword = String(request.input('currentPassword') || '')
    const newPassword = String(request.input('newPassword') || '')

    if (!currentPassword || !newPassword) {
      return response.badRequest({
        message: 'Informe a senha atual e a nova senha.',
      })
    }

    if (newPassword.length < 6) {
      return response.badRequest({
        message: 'A nova senha deve ter pelo menos 6 caracteres.',
      })
    }

    const isValid = await hash.verify(user.password, currentPassword)
    if (!isValid) {
      return response.badRequest({
        message: 'Senha atual incorreta.',
      })
    }

    user.password = newPassword
    await user.save()

    return response.ok({
      message: 'Senha alterada com sucesso.',
    })
  }
}
