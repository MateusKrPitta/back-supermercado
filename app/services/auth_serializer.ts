import type User from '#models/user'
import type Company from '#models/company'
import { getPlanConfig } from '#services/plan_limits'

export function serializeUser(user: User) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role as 'admin' | 'company',
    companyId: user.companyId,
    isActive: Boolean(user.isActive),
    initials: user.initials,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

export function serializeCompany(company: Company) {
  const planConfig = getPlanConfig(company.planName)
  return {
    id: company.id,
    name: company.name,
    document: company.document,
    logoUrl: company.logoUrl,
    whatsapp: company.whatsapp,
    address: company.address,
    businessHours: company.businessHours,
    serviceBadge: company.serviceBadge,
    isActive: Boolean(company.isActive),
    planName: company.planName || planConfig.name,
    planConfig,
    expiresAt: company.expiresAt ? String(company.expiresAt) : null,
    maxFlyers: company.maxFlyers ?? null,
    isExpired: company.isExpired,
    createdAt: company.createdAt,
    updatedAt: company.updatedAt,
  }
}
