import type { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import Product from '#models/product'
import Theme from '#models/theme'
import Flyer from '#models/flyer'

export default class SeederController {
  async run({ request, response }: HttpContext) {
    // Proteção contra reset acidental do banco em produção
    if (app.inProduction) {
      const configuredSecret = process.env.SEED_SECRET
      const providedSecret = request.header('x-seed-secret')
      if (!configuredSecret || providedSecret !== configuredSecret) {
        return response.forbidden({
          message: 'Endpoint de seed bloqueado em ambiente de produção.',
        })
      }
    }

    const result = await db.transaction(async (trx) => {
      // 1. Limpar e recriar temas padrão
      await Theme.query({ client: trx }).delete()
      await Product.query({ client: trx }).delete()
      await Flyer.query({ client: trx }).delete()

      const themeOrange = await Theme.create(
        {
          name: 'Supermercado Laranja (Padrão)',
          primaryColor: '#ea580c',
          secondaryColor: '#1e3a8a',
          badgeColor: '#f97316',
          isDefault: true,
          backgroundImage: '',
          headerImage: '',
        },
        { client: trx }
      )

      await Theme.create(
        {
          name: 'Especial Azul & Dourado',
          primaryColor: '#1d4ed8',
          secondaryColor: '#b45309',
          badgeColor: '#2563eb',
          isDefault: false,
          backgroundImage: '',
          headerImage: '',
        },
        { client: trx }
      )

      await Theme.create(
        {
          name: 'Quarta & Quinta da Carne (Vermelho)',
          primaryColor: '#dc2626',
          secondaryColor: '#7f1d1d',
          badgeColor: '#ef4444',
          isDefault: false,
          backgroundImage: '',
          headerImage: '',
        },
        { client: trx }
      )

    // 2. Cadastrar os 9 produtos da foto enviada pelo usuário
    const sampleProducts = [
      {
        name: 'Maionese Quero 500g',
        category: 'Mercearia',
        unit: '500g',
        imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=300&auto=format&fit=crop&q=80',
      },
      {
        name: "Maionese Hellmann's Sachê 200g",
        category: 'Mercearia',
        unit: '200g',
        imageUrl: 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?w=300&auto=format&fit=crop&q=80',
      },
      {
        name: 'Milho Verde Fugini 170g Sachê',
        category: 'Mercearia',
        unit: '170g',
        imageUrl: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=300&auto=format&fit=crop&q=80',
      },
      {
        name: 'Conhaque Presidente 970ml',
        category: 'Bebidas',
        unit: '970ml',
        imageUrl: 'https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?w=300&auto=format&fit=crop&q=80',
      },
      {
        name: 'Açúcar Refinado União 1kg',
        category: 'Mercearia',
        unit: '1kg',
        imageUrl: 'https://images.unsplash.com/photo-1622484216853-294bdfefc8f2?w=300&auto=format&fit=crop&q=80',
      },
      {
        name: 'Café Maracaju 500g',
        category: 'Mercearia',
        unit: '500g',
        imageUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=300&auto=format&fit=crop&q=80',
      },
      {
        name: 'Lasanha Bolonhesa Seara 600g',
        category: 'Congelados',
        unit: '600g',
        imageUrl: 'https://images.unsplash.com/photo-1574894809920-11b28e7367e3?w=300&auto=format&fit=crop&q=80',
      },
      {
        name: 'Filé de Tilápia Bello 800g',
        category: 'Pescados',
        unit: '800g',
        imageUrl: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=300&auto=format&fit=crop&q=80',
      },
      {
        name: 'Margarina Doriana c/ Sal 500g',
        category: 'Laticínios',
        unit: '500g',
        imageUrl: 'https://images.unsplash.com/photo-1589985290826-4b7bb135bc9d?w=300&auto=format&fit=crop&q=80',
      },
    ]

      const createdProducts = await Product.createMany(sampleProducts, { client: trx })

      // 3. Criar Encarte Inicial idêntico ao modelo da imagem
      const defaultFlyer = await Flyer.create(
        {
          title: 'Ofertas da Semana - Quinta a Sábado',
          format: 'POST_1080x1350',
          themeId: themeOrange.id,
          marketName: 'FAROS SUPERMERCADO',
          validityText: 'QUINTA - SÁBADO | 08/10 - 10/10',
          serviceBadge: 'Entregamos as suas compras!',
          whatsapp: '(67) 99881 - 3200',
          businessHours: 'Todos os dias das 06h às 20h',
          address: 'Av. Antônio Joaquim de Moura Andrade, 480',
          items: JSON.stringify([
            {
              productId: createdProducts[0].id,
              name: createdProducts[0].name,
              imageUrl: createdProducts[0].imageUrl,
              price: '6,98',
            },
            {
              productId: createdProducts[1].id,
              name: createdProducts[1].name,
              imageUrl: createdProducts[1].imageUrl,
              price: '5,98',
            },
            {
              productId: createdProducts[2].id,
              name: createdProducts[2].name,
              imageUrl: createdProducts[2].imageUrl,
              price: '3,29',
            },
            {
              productId: createdProducts[3].id,
              name: createdProducts[3].name,
              imageUrl: createdProducts[3].imageUrl,
              price: '14,98',
            },
            {
              productId: createdProducts[4].id,
              name: createdProducts[4].name,
              imageUrl: createdProducts[4].imageUrl,
              price: '5,49',
            },
            {
              productId: createdProducts[5].id,
              name: createdProducts[5].name,
              imageUrl: createdProducts[5].imageUrl,
              price: '19,98',
            },
            {
              productId: createdProducts[6].id,
              name: createdProducts[6].name,
              imageUrl: createdProducts[6].imageUrl,
              price: '15,98',
            },
            {
              productId: createdProducts[7].id,
              name: createdProducts[7].name,
              imageUrl: createdProducts[7].imageUrl,
              price: '36,98',
            },
            {
              productId: createdProducts[8].id,
              name: createdProducts[8].name,
              imageUrl: createdProducts[8].imageUrl,
              price: '7,98',
            },
          ]),
        },
        { client: trx }
      )

      return { productsCount: createdProducts.length, flyerId: defaultFlyer.id }
    })

    return response.ok({
      message: 'Banco de dados inicializado com sucesso!',
      productsCount: result.productsCount,
      flyerId: result.flyerId,
    })
  }
}
