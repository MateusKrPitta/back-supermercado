/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

const placeholder: any = {}

const routes = {
  'access_tokens.store': {
    methods: ["POST"],
    pattern: '/api/auth/login',
    tokens: [{"old":"/api/auth/login","type":0,"val":"api","end":""},{"old":"/api/auth/login","type":0,"val":"auth","end":""},{"old":"/api/auth/login","type":0,"val":"login","end":""}],
    types: placeholder as Registry['access_tokens.store']['types'],
  },
  'access_tokens.me': {
    methods: ["GET","HEAD"],
    pattern: '/api/auth/me',
    tokens: [{"old":"/api/auth/me","type":0,"val":"api","end":""},{"old":"/api/auth/me","type":0,"val":"auth","end":""},{"old":"/api/auth/me","type":0,"val":"me","end":""}],
    types: placeholder as Registry['access_tokens.me']['types'],
  },
  'access_tokens.destroy': {
    methods: ["POST"],
    pattern: '/api/auth/logout',
    tokens: [{"old":"/api/auth/logout","type":0,"val":"api","end":""},{"old":"/api/auth/logout","type":0,"val":"auth","end":""},{"old":"/api/auth/logout","type":0,"val":"logout","end":""}],
    types: placeholder as Registry['access_tokens.destroy']['types'],
  },
  'profile.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/profile',
    tokens: [{"old":"/api/profile","type":0,"val":"api","end":""},{"old":"/api/profile","type":0,"val":"profile","end":""}],
    types: placeholder as Registry['profile.show']['types'],
  },
  'profile.update': {
    methods: ["PUT"],
    pattern: '/api/profile',
    tokens: [{"old":"/api/profile","type":0,"val":"api","end":""},{"old":"/api/profile","type":0,"val":"profile","end":""}],
    types: placeholder as Registry['profile.update']['types'],
  },
  'profile.update_password': {
    methods: ["PUT"],
    pattern: '/api/profile/password',
    tokens: [{"old":"/api/profile/password","type":0,"val":"api","end":""},{"old":"/api/profile/password","type":0,"val":"profile","end":""},{"old":"/api/profile/password","type":0,"val":"password","end":""}],
    types: placeholder as Registry['profile.update_password']['types'],
  },
  'products.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/products',
    tokens: [{"old":"/api/products","type":0,"val":"api","end":""},{"old":"/api/products","type":0,"val":"products","end":""}],
    types: placeholder as Registry['products.index']['types'],
  },
  'products.store': {
    methods: ["POST"],
    pattern: '/api/products',
    tokens: [{"old":"/api/products","type":0,"val":"api","end":""},{"old":"/api/products","type":0,"val":"products","end":""}],
    types: placeholder as Registry['products.store']['types'],
  },
  'products.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/products/:id',
    tokens: [{"old":"/api/products/:id","type":0,"val":"api","end":""},{"old":"/api/products/:id","type":0,"val":"products","end":""},{"old":"/api/products/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['products.show']['types'],
  },
  'products.update': {
    methods: ["PUT"],
    pattern: '/api/products/:id',
    tokens: [{"old":"/api/products/:id","type":0,"val":"api","end":""},{"old":"/api/products/:id","type":0,"val":"products","end":""},{"old":"/api/products/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['products.update']['types'],
  },
  'products.destroy': {
    methods: ["DELETE"],
    pattern: '/api/products/:id',
    tokens: [{"old":"/api/products/:id","type":0,"val":"api","end":""},{"old":"/api/products/:id","type":0,"val":"products","end":""},{"old":"/api/products/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['products.destroy']['types'],
  },
  'themes.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/themes',
    tokens: [{"old":"/api/themes","type":0,"val":"api","end":""},{"old":"/api/themes","type":0,"val":"themes","end":""}],
    types: placeholder as Registry['themes.index']['types'],
  },
  'themes.store': {
    methods: ["POST"],
    pattern: '/api/themes',
    tokens: [{"old":"/api/themes","type":0,"val":"api","end":""},{"old":"/api/themes","type":0,"val":"themes","end":""}],
    types: placeholder as Registry['themes.store']['types'],
  },
  'themes.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/themes/:id',
    tokens: [{"old":"/api/themes/:id","type":0,"val":"api","end":""},{"old":"/api/themes/:id","type":0,"val":"themes","end":""},{"old":"/api/themes/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['themes.show']['types'],
  },
  'themes.update': {
    methods: ["PUT"],
    pattern: '/api/themes/:id',
    tokens: [{"old":"/api/themes/:id","type":0,"val":"api","end":""},{"old":"/api/themes/:id","type":0,"val":"themes","end":""},{"old":"/api/themes/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['themes.update']['types'],
  },
  'themes.destroy': {
    methods: ["DELETE"],
    pattern: '/api/themes/:id',
    tokens: [{"old":"/api/themes/:id","type":0,"val":"api","end":""},{"old":"/api/themes/:id","type":0,"val":"themes","end":""},{"old":"/api/themes/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['themes.destroy']['types'],
  },
  'flyers.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/flyers',
    tokens: [{"old":"/api/flyers","type":0,"val":"api","end":""},{"old":"/api/flyers","type":0,"val":"flyers","end":""}],
    types: placeholder as Registry['flyers.index']['types'],
  },
  'flyers.store': {
    methods: ["POST"],
    pattern: '/api/flyers',
    tokens: [{"old":"/api/flyers","type":0,"val":"api","end":""},{"old":"/api/flyers","type":0,"val":"flyers","end":""}],
    types: placeholder as Registry['flyers.store']['types'],
  },
  'flyers.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/flyers/:id',
    tokens: [{"old":"/api/flyers/:id","type":0,"val":"api","end":""},{"old":"/api/flyers/:id","type":0,"val":"flyers","end":""},{"old":"/api/flyers/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['flyers.show']['types'],
  },
  'flyers.update': {
    methods: ["PUT"],
    pattern: '/api/flyers/:id',
    tokens: [{"old":"/api/flyers/:id","type":0,"val":"api","end":""},{"old":"/api/flyers/:id","type":0,"val":"flyers","end":""},{"old":"/api/flyers/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['flyers.update']['types'],
  },
  'flyers.destroy': {
    methods: ["DELETE"],
    pattern: '/api/flyers/:id',
    tokens: [{"old":"/api/flyers/:id","type":0,"val":"api","end":""},{"old":"/api/flyers/:id","type":0,"val":"flyers","end":""},{"old":"/api/flyers/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['flyers.destroy']['types'],
  },
  'flyers.duplicate': {
    methods: ["POST"],
    pattern: '/api/flyers/:id/duplicate',
    tokens: [{"old":"/api/flyers/:id/duplicate","type":0,"val":"api","end":""},{"old":"/api/flyers/:id/duplicate","type":0,"val":"flyers","end":""},{"old":"/api/flyers/:id/duplicate","type":1,"val":"id","end":""},{"old":"/api/flyers/:id/duplicate","type":0,"val":"duplicate","end":""}],
    types: placeholder as Registry['flyers.duplicate']['types'],
  },
  'uploads.store': {
    methods: ["POST"],
    pattern: '/api/uploads',
    tokens: [{"old":"/api/uploads","type":0,"val":"api","end":""},{"old":"/api/uploads","type":0,"val":"uploads","end":""}],
    types: placeholder as Registry['uploads.store']['types'],
  },
  'admin_companies.dashboard': {
    methods: ["GET","HEAD"],
    pattern: '/api/admin/dashboard',
    tokens: [{"old":"/api/admin/dashboard","type":0,"val":"api","end":""},{"old":"/api/admin/dashboard","type":0,"val":"admin","end":""},{"old":"/api/admin/dashboard","type":0,"val":"dashboard","end":""}],
    types: placeholder as Registry['admin_companies.dashboard']['types'],
  },
  'admin_companies.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/admin/companies',
    tokens: [{"old":"/api/admin/companies","type":0,"val":"api","end":""},{"old":"/api/admin/companies","type":0,"val":"admin","end":""},{"old":"/api/admin/companies","type":0,"val":"companies","end":""}],
    types: placeholder as Registry['admin_companies.index']['types'],
  },
  'admin_companies.store': {
    methods: ["POST"],
    pattern: '/api/admin/companies',
    tokens: [{"old":"/api/admin/companies","type":0,"val":"api","end":""},{"old":"/api/admin/companies","type":0,"val":"admin","end":""},{"old":"/api/admin/companies","type":0,"val":"companies","end":""}],
    types: placeholder as Registry['admin_companies.store']['types'],
  },
  'admin_companies.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/admin/companies/:id',
    tokens: [{"old":"/api/admin/companies/:id","type":0,"val":"api","end":""},{"old":"/api/admin/companies/:id","type":0,"val":"admin","end":""},{"old":"/api/admin/companies/:id","type":0,"val":"companies","end":""},{"old":"/api/admin/companies/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin_companies.show']['types'],
  },
  'admin_companies.update': {
    methods: ["PUT"],
    pattern: '/api/admin/companies/:id',
    tokens: [{"old":"/api/admin/companies/:id","type":0,"val":"api","end":""},{"old":"/api/admin/companies/:id","type":0,"val":"admin","end":""},{"old":"/api/admin/companies/:id","type":0,"val":"companies","end":""},{"old":"/api/admin/companies/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin_companies.update']['types'],
  },
  'admin_companies.reset_password': {
    methods: ["POST"],
    pattern: '/api/admin/companies/:id/reset-password',
    tokens: [{"old":"/api/admin/companies/:id/reset-password","type":0,"val":"api","end":""},{"old":"/api/admin/companies/:id/reset-password","type":0,"val":"admin","end":""},{"old":"/api/admin/companies/:id/reset-password","type":0,"val":"companies","end":""},{"old":"/api/admin/companies/:id/reset-password","type":1,"val":"id","end":""},{"old":"/api/admin/companies/:id/reset-password","type":0,"val":"reset-password","end":""}],
    types: placeholder as Registry['admin_companies.reset_password']['types'],
  },
  'admin_companies.destroy': {
    methods: ["DELETE"],
    pattern: '/api/admin/companies/:id',
    tokens: [{"old":"/api/admin/companies/:id","type":0,"val":"api","end":""},{"old":"/api/admin/companies/:id","type":0,"val":"admin","end":""},{"old":"/api/admin/companies/:id","type":0,"val":"companies","end":""},{"old":"/api/admin/companies/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin_companies.destroy']['types'],
  },
  'database_seeder.run': {
    methods: ["POST"],
    pattern: '/api/admin/seed',
    tokens: [{"old":"/api/admin/seed","type":0,"val":"api","end":""},{"old":"/api/admin/seed","type":0,"val":"admin","end":""},{"old":"/api/admin/seed","type":0,"val":"seed","end":""}],
    types: placeholder as Registry['database_seeder.run']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
