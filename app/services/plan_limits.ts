export type PlanTierId = 'basico' | 'profissional' | 'premium' | 'teste'

export interface PlanConfig {
  id: PlanTierId
  name: string
  priceMonthly: number
  maxFlyersPerWeek: number | null // null = ilimitado
  maxOwnProducts: number | null // null = ilimitado
  maxBranches: number
  features: {
    allowStory: boolean
    allowAiBgRemoval: boolean
    allowCoverStudio: boolean
    allowBatchImport: boolean
    allowPdfExport: boolean
    allowPublicLink: boolean
    allowAiCaption: boolean
  }
}

export const PLAN_CATALOG: Record<PlanTierId, PlanConfig> = {
  teste: {
    id: 'teste',
    name: 'Teste',
    priceMonthly: 0,
    maxFlyersPerWeek: 5,
    maxOwnProducts: 50,
    maxBranches: 1,
    features: {
      allowStory: true,
      allowAiBgRemoval: true,
      allowCoverStudio: true,
      allowBatchImport: true,
      allowPdfExport: true,
      allowPublicLink: true,
      allowAiCaption: true,
    },
  },
  basico: {
    id: 'basico',
    name: 'Básico',
    priceMonthly: 97,
    maxFlyersPerWeek: 3,
    maxOwnProducts: 100,
    maxBranches: 1,
    features: {
      allowStory: false,
      allowAiBgRemoval: false,
      allowCoverStudio: false,
      allowBatchImport: false,
      allowPdfExport: false,
      allowPublicLink: false,
      allowAiCaption: false,
    },
  },
  profissional: {
    id: 'profissional',
    name: 'Profissional',
    priceMonthly: 197,
    maxFlyersPerWeek: 10,
    maxOwnProducts: 500,
    maxBranches: 1,
    features: {
      allowStory: true,
      allowAiBgRemoval: true,
      allowCoverStudio: true,
      allowBatchImport: true,
      allowPdfExport: true,
      allowPublicLink: true,
      allowAiCaption: true,
    },
  },
  premium: {
    id: 'premium',
    name: 'Premium',
    priceMonthly: 347,
    maxFlyersPerWeek: null,
    maxOwnProducts: null,
    maxBranches: 3,
    features: {
      allowStory: true,
      allowAiBgRemoval: true,
      allowCoverStudio: true,
      allowBatchImport: true,
      allowPdfExport: true,
      allowPublicLink: true,
      allowAiCaption: true,
    },
  },
}

export function normalizePlanId(planName?: string | null): PlanTierId {
  const normalized = (planName || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

  if (normalized === 'basico' || normalized === 'basic') return 'basico'
  if (normalized === 'premium' || normalized === 'rede' || normalized === 'ilimitado') {
    return 'premium'
  }
  if (normalized === 'teste' || normalized === 'trial') return 'teste'
  // Padrão para 'Profissional', 'Mensal' ou planos legados
  return 'profissional'
}

export function getPlanConfig(planName?: string | null): PlanConfig {
  return PLAN_CATALOG[normalizePlanId(planName)]
}
