import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'
import Company from '#models/company'
import Flyer from '#models/flyer'
import Product from '#models/product'

export default class AdminSeeder extends BaseSeeder {
  async run() {
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@superofertas.com').trim().toLowerCase()
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123'

    const existingAdmin = await User.findBy('email', adminEmail)
    if (!existingAdmin) {
      await User.create({
        fullName: 'Administrador SuperOfertas',
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        companyId: null,
        isActive: true,
      })
      console.log(`[AdminSeeder] Admin criado: ${adminEmail}`)
    } else if (existingAdmin.role !== 'admin') {
      existingAdmin.role = 'admin'
      existingAdmin.isActive = true
      await existingAdmin.save()
    }

    // Se já existirem produtos/encartes legados sem empresa vinculada,
    // cria uma empresa padrão para preservar esses dados sem perda.
    const orphanFlyersCount = await Flyer.query().whereNull('company_id').count('* as total').first()
    const orphanProductsCount = await Product.query().whereNull('company_id').count('* as total').first()
    const hasOrphans =
      Number(orphanFlyersCount?.$extras.total || 0) > 0 ||
      Number(orphanProductsCount?.$extras.total || 0) > 0

    const existingCompanies = await Company.query().count('* as total').first()
    const hasCompanies = Number(existingCompanies?.$extras.total || 0) > 0

    if (hasOrphans && !hasCompanies) {
      const defaultCompany = await Company.create({
        name: 'Supermercado Modelo',
        whatsapp: '(11) 99999-9999',
        businessHours: 'Seg a Sáb: 07h às 21h | Dom: 07h às 13h',
        serviceBadge: 'OFERTAS DA SEMANA',
        isActive: true,
      })

      const demoEmail = 'mercado@superofertas.com'
      const existingDemoUser = await User.findBy('email', demoEmail)
      if (!existingDemoUser) {
        await User.create({
          fullName: 'Gerente Supermercado Modelo',
          email: demoEmail,
          password: process.env.DEMO_COMPANY_PASSWORD || 'mercado123',
          role: 'company',
          companyId: defaultCompany.id,
          isActive: true,
        })
        console.log(`[AdminSeeder] Empresa padrão criada: ${demoEmail}`)
      }

      await Flyer.query().whereNull('company_id').update({ companyId: defaultCompany.id })
      await Product.query().whereNull('company_id').update({ companyId: defaultCompany.id })
      const { default: Theme } = await import('#models/theme')
      await Theme.query().whereNull('company_id').update({ companyId: defaultCompany.id })
      console.log('[AdminSeeder] Encartes, capas e produtos existentes vinculados à empresa padrão.')
    }
  }
}
