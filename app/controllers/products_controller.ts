import type { HttpContext } from '@adonisjs/core/http'
import Product from '#models/product'
import Company from '#models/company'
import { getPlanConfig } from '#services/plan_limits'
import {
  deleteOrphanUploadIfUnused,
  persistDataUrlIfNeeded,
} from '#services/upload_storage_service'

export default class ProductsController {
  async index({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const rawSearch = request.input('q')
    const search = typeof rawSearch === 'string' ? rawSearch.trim() : ''
    const category = request.input('category')
    const scope = request.input('scope', 'all')
    const all = request.input('all') === '1' || request.input('all') === 'true'
    const safePage = Math.max(1, Number(request.input('page', 1)) || 1)
    const rawLimit = Number(request.input('limit', 10))
    const safeLimit = Math.min(100, Math.max(1, Number.isFinite(rawLimit) ? rawLimit : 10))

    const query = Product.query().orderBy('id', 'desc')

    // Catálogo de produtos e imagens é compartilhado entre todas as empresas
    if (user.role === 'admin' && request.input('companyId')) {
      query.where('company_id', Number(request.input('companyId')))
    } else if (scope === 'global') {
      query.whereNull('company_id')
    } else if (scope === 'mine' && user.companyId) {
      query.where('company_id', user.companyId)
    }

    if (search) {
      query.where('name', 'like', `%${search}%`)
    }

    if (category && category !== 'Todos') {
      query.where('category', category)
    }

    if (all) {
      const products = await query.limit(500)
      return response.ok(products)
    }

    const paginated = await query.paginate(safePage, safeLimit)
    return response.ok(paginated)
  }

  async store({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const payload = request.only(['name', 'category', 'imageUrl', 'unit'])
    const name = typeof payload.name === 'string' ? payload.name.trim() : ''

    if (!name || !payload.imageUrl) {
      return response.badRequest({ message: 'Nome e imagem são obrigatórios' })
    }

    const companyId =
      user.role === 'admin' ? (request.input('companyId') ? Number(request.input('companyId')) : null) : user.companyId

    if (user.role !== 'admin' && !companyId) {
      return response.forbidden({ message: 'Usuário sem empresa vinculada.' })
    }

    if (user.role !== 'admin' && companyId) {
      const company = await Company.find(companyId)
      if (company) {
        const plan = getPlanConfig(company.planName)
        if (plan.maxOwnProducts && plan.maxOwnProducts > 0) {
          const countRow = await Product.query()
            .where('company_id', companyId)
            .count('* as total')
            .first()
          const currentCount = Number(countRow?.$extras.total || 0)
          if (currentCount >= plan.maxOwnProducts) {
            return response.forbidden({
              message: `Limite de produtos próprios do plano ${plan.name} atingido (${plan.maxOwnProducts}). Você pode continuar usando o Catálogo Global ou fazer upgrade.`,
            })
          }
        }
      }
    }

    const imageUrl = (await persistDataUrlIfNeeded(payload.imageUrl)) || payload.imageUrl

    const product = await Product.create({
      companyId,
      name: name.slice(0, 255),
      category: (typeof payload.category === 'string' && payload.category.trim()) || 'Geral',
      imageUrl,
      unit: (typeof payload.unit === 'string' && payload.unit.trim().slice(0, 50)) || 'un',
    })

    return response.created(product)
  }

  async show({ params, response }: HttpContext) {
    const product = await Product.find(params.id)
    if (!product) {
      return response.notFound({ message: 'Produto não encontrado' })
    }
    return response.ok(product)
  }

  async update({ auth, params, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const product = await Product.find(params.id)
    if (!product) {
      return response.notFound({ message: 'Produto não encontrado' })
    }
    if (user.role !== 'admin' && product.companyId !== user.companyId) {
      return response.forbidden({
        message: 'Você só pode editar produtos cadastrados pela sua empresa.',
      })
    }

    const previousImageUrl = product.imageUrl
    const payload = request.only(['name', 'category', 'imageUrl', 'unit'])

    if (typeof payload.name === 'string') {
      payload.name = payload.name.trim().slice(0, 255)
    }
    if (typeof payload.unit === 'string') {
      payload.unit = payload.unit.trim().slice(0, 50)
    }
    if (payload.imageUrl) {
      payload.imageUrl = (await persistDataUrlIfNeeded(payload.imageUrl)) || payload.imageUrl
    }

    product.merge(payload)
    await product.save()

    if (previousImageUrl && previousImageUrl !== product.imageUrl) {
      void deleteOrphanUploadIfUnused(previousImageUrl)
    }

    return response.ok(product)
  }

  async destroy({ auth, params, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const product = await Product.find(params.id)
    if (!product) {
      return response.notFound({ message: 'Produto não encontrado' })
    }
    if (user.role !== 'admin' && product.companyId !== user.companyId) {
      return response.forbidden({
        message: 'Você só pode excluir produtos cadastrados pela sua empresa.',
      })
    }

    const imageUrl = product.imageUrl
    await product.delete()

    if (imageUrl) {
      void deleteOrphanUploadIfUnused(imageUrl)
    }

    return response.ok({ message: 'Produto excluído com sucesso' })
  }
}
