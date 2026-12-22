/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

const AccessTokensController = () => import('#controllers/access_tokens_controller')
const ProfileController = () => import('#controllers/profile_controller')
const AdminCompaniesController = () => import('#controllers/admin_companies_controller')
const ProductsController = () => import('#controllers/products_controller')
const ThemesController = () => import('#controllers/themes_controller')
const FlyersController = () => import('#controllers/flyers_controller')
const UploadsController = () => import('#controllers/uploads_controller')
const DatabaseSeeder = () => import('#controllers/seeder_controller')

router.get('/', () => {
  return { status: 'online', app: 'Supermercado Encartes & Ofertas API' }
})

router
  .group(() => {
    // Autenticação pública
    router.post('auth/login', [AccessTokensController, 'store'])

    // Encarte público (sem autenticação, para clientes finais / QR Code)
    router.get('public/flyers/:slug', [FlyersController, 'showPublic'])

    // Rotas autenticadas (Admin e Empresas)
    router
      .group(() => {
        router.get('auth/me', [AccessTokensController, 'me'])
        router.post('auth/logout', [AccessTokensController, 'destroy'])

        // Perfil da conta e da empresa
        router.get('profile', [ProfileController, 'show'])
        router.put('profile', [ProfileController, 'update'])
        router.put('profile/password', [ProfileController, 'updatePassword'])

        // Produtos (escopados por empresa)
        router.get('products', [ProductsController, 'index'])
        router.post('products', [ProductsController, 'store'])
        router.get('products/:id', [ProductsController, 'show'])
        router.put('products/:id', [ProductsController, 'update'])
        router.delete('products/:id', [ProductsController, 'destroy'])

        // Temas e Capas de Fundo (próprios + globais)
        router.get('themes', [ThemesController, 'index'])
        router.post('themes', [ThemesController, 'store'])
        router.get('themes/:id', [ThemesController, 'show'])
        router.put('themes/:id', [ThemesController, 'update'])
        router.delete('themes/:id', [ThemesController, 'destroy'])

        // Encartes Promocionais (escopados por empresa)
        router.get('flyers', [FlyersController, 'index'])
        router.post('flyers', [FlyersController, 'store'])
        router.get('flyers/:id', [FlyersController, 'show'])
        router.put('flyers/:id', [FlyersController, 'update'])
        router.delete('flyers/:id', [FlyersController, 'destroy'])
        router.post('flyers/:id/duplicate', [FlyersController, 'duplicate'])
        router.post('flyers/:id/publish-public', [FlyersController, 'publishPublic'])

        // Upload de Imagens
        router.post('uploads', [UploadsController, 'store'])
      })
      .use(middleware.auth())

    // Rotas exclusivas do Administrador
    router
      .group(() => {
        router.get('dashboard', [AdminCompaniesController, 'dashboard'])
        router.get('companies', [AdminCompaniesController, 'index'])
        router.post('companies', [AdminCompaniesController, 'store'])
        router.get('companies/:id', [AdminCompaniesController, 'show'])
        router.put('companies/:id', [AdminCompaniesController, 'update'])
        router.post('companies/:id/reset-password', [AdminCompaniesController, 'resetPassword'])
        router.delete('companies/:id', [AdminCompaniesController, 'destroy'])
        router.post('seed', [DatabaseSeeder, 'run'])
      })
      .prefix('/admin')
      .use([middleware.auth(), middleware.admin()])
  })
  .prefix('/api')
