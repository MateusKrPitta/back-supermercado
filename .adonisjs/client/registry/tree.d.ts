/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  accessTokens: {
    store: typeof routes['access_tokens.store']
    me: typeof routes['access_tokens.me']
    destroy: typeof routes['access_tokens.destroy']
  }
  profile: {
    show: typeof routes['profile.show']
    update: typeof routes['profile.update']
    updatePassword: typeof routes['profile.update_password']
  }
  products: {
    index: typeof routes['products.index']
    store: typeof routes['products.store']
    show: typeof routes['products.show']
    update: typeof routes['products.update']
    destroy: typeof routes['products.destroy']
  }
  themes: {
    index: typeof routes['themes.index']
    store: typeof routes['themes.store']
    show: typeof routes['themes.show']
    update: typeof routes['themes.update']
    destroy: typeof routes['themes.destroy']
  }
  flyers: {
    index: typeof routes['flyers.index']
    store: typeof routes['flyers.store']
    show: typeof routes['flyers.show']
    update: typeof routes['flyers.update']
    destroy: typeof routes['flyers.destroy']
    duplicate: typeof routes['flyers.duplicate']
  }
  uploads: {
    store: typeof routes['uploads.store']
  }
  adminCompanies: {
    dashboard: typeof routes['admin_companies.dashboard']
    index: typeof routes['admin_companies.index']
    store: typeof routes['admin_companies.store']
    show: typeof routes['admin_companies.show']
    update: typeof routes['admin_companies.update']
    resetPassword: typeof routes['admin_companies.reset_password']
    destroy: typeof routes['admin_companies.destroy']
  }
  databaseSeeder: {
    run: typeof routes['database_seeder.run']
  }
}
