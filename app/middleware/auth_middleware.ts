import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import type { Authenticators } from '@adonisjs/auth/types'
import Company from '#models/company'

/**
 * Auth middleware authenticates HTTP requests and verifies
 * that both the user and (when applicable) their company are active.
 */
export default class AuthMiddleware {
  async handle(
    ctx: HttpContext,
    next: NextFn,
    options: {
      guards?: (keyof Authenticators)[]
    } = {}
  ) {
    const user = await ctx.auth.authenticateUsing(options.guards)

    if (!user.isActive) {
      return ctx.response.forbidden({
        message: 'Sua conta está desativada. Entre em contato com o administrador.',
      })
    }

    if (user.role !== 'admin' && user.companyId) {
      const company = await Company.find(user.companyId)
      if (!company || !company.isActive) {
        return ctx.response.forbidden({
          message: 'O acesso desta empresa está desativado. Entre em contato com o administrador.',
        })
      }
      if (company.isExpired) {
        return ctx.response.forbidden({
          message:
            'A assinatura desta empresa venceu. Entre em contato com o administrador para renovar.',
        })
      }
    }

    return next()
  }
}
