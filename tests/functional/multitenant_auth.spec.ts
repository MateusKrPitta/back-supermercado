import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import { DateTime } from 'luxon'
import Company from '#models/company'
import User from '#models/user'
import Product from '#models/product'

test.group('Auth, Planos e Isolamento Multiempresa', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('health check responde online', async ({ client, assert }) => {
    const response = await client.get('/')
    response.assertStatus(200)
    assert.equal(response.body().status, 'online')
  })

  test('empresa ativa faz login e consulta /api/auth/me com dados do plano', async ({
    client,
    assert,
  }) => {
    const company = await Company.create({
      name: 'Mercado Teste Alpha',
      isActive: true,
      planName: 'Anual',
      expiresAt: DateTime.now().plus({ days: 30 }),
      maxFlyers: 20,
    })

    await User.create({
      fullName: 'Responsável Alpha',
      email: 'alpha-test@mercado.com',
      password: 'password123',
      role: 'company',
      companyId: company.id,
      isActive: true,
    })

    const loginRes = await client.post('/api/auth/login').json({
      email: 'alpha-test@mercado.com',
      password: 'password123',
    })

    loginRes.assertStatus(200)
    const loginBody = loginRes.body() as any
    const token = loginBody.token
    assert.isString(token)
    assert.equal(loginBody.company?.planName, 'Anual')
    assert.equal(loginBody.company?.maxFlyers, 20)
    assert.equal(loginBody.company?.isExpired, false)

    const meRes = await client.get('/api/auth/me').bearerToken(token)
    meRes.assertStatus(200)
    assert.equal((meRes.body() as any).company?.id, company.id)
  })

  test('empresa com assinatura vencida e bloqueada no login', async ({ client }) => {
    const company = await Company.create({
      name: 'Mercado Vencido',
      isActive: true,
      planName: 'Mensal',
      expiresAt: DateTime.now().minus({ days: 2 }),
    })

    await User.create({
      fullName: 'Gestor Vencido',
      email: 'vencido-test@mercado.com',
      password: 'password123',
      role: 'company',
      companyId: company.id,
      isActive: true,
    })

    const loginRes = await client.post('/api/auth/login').json({
      email: 'vencido-test@mercado.com',
      password: 'password123',
    })

    loginRes.assertStatus(403)
  })

  test('respeita limite maxFlyers do plano da empresa', async ({ client }) => {
    const company = await Company.create({
      name: 'Mercado Plano Teste',
      isActive: true,
      planName: 'Teste',
      maxFlyers: 1,
    })

    await User.create({
      fullName: 'Gestor Limite',
      email: 'limite-test@mercado.com',
      password: 'password123',
      role: 'company',
      companyId: company.id,
      isActive: true,
    })

    const loginRes = await client.post('/api/auth/login').json({
      email: 'limite-test@mercado.com',
      password: 'password123',
    })
    const token = loginRes.body().token

    const first = await client.post('/api/flyers').bearerToken(token).json({
      title: 'Encarte 1',
      format: 'POST_1080x1350',
      items: [],
    })
    first.assertStatus(201)

    const second = await client.post('/api/flyers').bearerToken(token).json({
      title: 'Encarte 2',
      format: 'POST_1080x1350',
      items: [],
    })
    second.assertStatus(403)
  })

  test('isolamento multiempresa impede Empresa B de ver ou alterar dados da Empresa A', async ({
    client,
    assert,
  }) => {
    const companyA = await Company.create({ name: 'Mercado A', isActive: true })
    const companyB = await Company.create({ name: 'Mercado B', isActive: true })

    await User.create({
      fullName: 'User A',
      email: 'user-a-iso@mercado.com',
      password: 'password123',
      role: 'company',
      companyId: companyA.id,
      isActive: true,
    })

    await User.create({
      fullName: 'User B',
      email: 'user-b-iso@mercado.com',
      password: 'password123',
      role: 'company',
      companyId: companyB.id,
      isActive: true,
    })

    const tokenA = (
      await client.post('/api/auth/login').json({
        email: 'user-a-iso@mercado.com',
        password: 'password123',
      })
    ).body().token

    const tokenB = (
      await client.post('/api/auth/login').json({
        email: 'user-b-iso@mercado.com',
        password: 'password123',
      })
    ).body().token

    // Empresa A cria um encarte e um produto
    const flyerRes = await client.post('/api/flyers').bearerToken(tokenA).json({
      title: 'Oferta Secreta A',
      format: 'POST_1080x1350',
      items: [],
    })
    flyerRes.assertStatus(201)
    const flyerId = (flyerRes.body() as any).id

    const prodA = await Product.create({
      companyId: companyA.id,
      name: 'Produto Exclusivo A',
      category: 'Mercearia',
      imageUrl: 'https://example.com/a.png',
      unit: 'un',
    })

    // Empresa B não enxerga o encarte de A
    const listB = await client.get('/api/flyers').bearerToken(tokenB)
    listB.assertStatus(200)
    const idsB = ((listB.body() as any).data || []).map((f: any) => f.id)
    assert.notInclude(idsB, flyerId)

    // Empresa B não consegue abrir nem excluir o encarte de A
    ;(await client.get(`/api/flyers/${flyerId}`).bearerToken(tokenB)).assertStatus(404)
    ;(await client.delete(`/api/flyers/${flyerId}`).bearerToken(tokenB)).assertStatus(404)

    // Empresa B não consegue editar ou excluir o produto de A
    ;(
      await client.put(`/api/products/${prodA.id}`).bearerToken(tokenB).json({ name: 'Hack' })
    ).assertStatus(403)
    ;(await client.delete(`/api/products/${prodA.id}`).bearerToken(tokenB)).assertStatus(403)
  })
})
