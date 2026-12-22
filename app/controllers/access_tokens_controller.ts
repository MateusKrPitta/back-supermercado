import User from '#models/user'
import Company from '#models/company'
import { loginValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'
import { serializeCompany, serializeUser } from '#services/auth_serializer'

export default class AccessTokensController {
  async store({ request, response }: HttpContext) {
    const { email, password } = await request.validateUsing(loginValidator)

    let user: User
    try {
      user = await User.verifyCredentials(email.trim().toLowerCase(), password)
    } catch {
      return response.unauthorized({
        message: 'E-mail ou senha inválidos.',
      })
    }

    if (!user.isActive) {
      return response.forbidden({
        message: 'Sua conta está desativada. Entre em contato com o administrador.',
      })
    }

    let company: Company | null = null
    if (user.companyId) {
      company = await Company.find(user.companyId)
      if (user.role !== 'admin' && (!company || !company.isActive)) {
        return response.forbidden({
          message: 'O acesso desta empresa está desativado. Entre em contato com o administrador.',
        })
      }
      if (user.role !== 'admin' && company && company.isExpired) {
        return response.forbidden({
          message:
            'A assinatura desta empresa venceu. Entre em contato com o administrador para renovar.',
        })
      }
    }

    const token = await User.accessTokens.create(user)

    return response.ok({
      token: token.value!.release(),
      user: serializeUser(user),
      company: company ? serializeCompany(company) : null,
    })
  }

  async me({ auth, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const company = user.companyId ? await Company.find(user.companyId) : null

    return response.ok({
      user: serializeUser(user),
      company: company ? serializeCompany(company) : null,
    })
  }

  async destroy({ auth, response }: HttpContext) {
    const user = auth.getUserOrFail()
    if (user.currentAccessToken) {
      await User.accessTokens.delete(user, user.currentAccessToken.identifier)
    }

    return response.ok({
      message: 'Sessão encerrada com sucesso.',
    })
  }
}
