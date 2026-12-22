import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'access_tokens.store': { paramsTuple?: []; params?: {} }
    'access_tokens.me': { paramsTuple?: []; params?: {} }
    'access_tokens.destroy': { paramsTuple?: []; params?: {} }
    'profile.show': { paramsTuple?: []; params?: {} }
    'profile.update': { paramsTuple?: []; params?: {} }
    'profile.update_password': { paramsTuple?: []; params?: {} }
    'products.index': { paramsTuple?: []; params?: {} }
    'products.store': { paramsTuple?: []; params?: {} }
    'products.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'products.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'products.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'themes.index': { paramsTuple?: []; params?: {} }
    'themes.store': { paramsTuple?: []; params?: {} }
    'themes.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'themes.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'themes.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'flyers.index': { paramsTuple?: []; params?: {} }
    'flyers.store': { paramsTuple?: []; params?: {} }
    'flyers.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'flyers.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'flyers.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'flyers.duplicate': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'uploads.store': { paramsTuple?: []; params?: {} }
    'admin_companies.dashboard': { paramsTuple?: []; params?: {} }
    'admin_companies.index': { paramsTuple?: []; params?: {} }
    'admin_companies.store': { paramsTuple?: []; params?: {} }
    'admin_companies.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin_companies.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin_companies.reset_password': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin_companies.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'database_seeder.run': { paramsTuple?: []; params?: {} }
  }
  GET: {
    'access_tokens.me': { paramsTuple?: []; params?: {} }
    'profile.show': { paramsTuple?: []; params?: {} }
    'products.index': { paramsTuple?: []; params?: {} }
    'products.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'themes.index': { paramsTuple?: []; params?: {} }
    'themes.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'flyers.index': { paramsTuple?: []; params?: {} }
    'flyers.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin_companies.dashboard': { paramsTuple?: []; params?: {} }
    'admin_companies.index': { paramsTuple?: []; params?: {} }
    'admin_companies.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  HEAD: {
    'access_tokens.me': { paramsTuple?: []; params?: {} }
    'profile.show': { paramsTuple?: []; params?: {} }
    'products.index': { paramsTuple?: []; params?: {} }
    'products.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'themes.index': { paramsTuple?: []; params?: {} }
    'themes.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'flyers.index': { paramsTuple?: []; params?: {} }
    'flyers.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin_companies.dashboard': { paramsTuple?: []; params?: {} }
    'admin_companies.index': { paramsTuple?: []; params?: {} }
    'admin_companies.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  POST: {
    'access_tokens.store': { paramsTuple?: []; params?: {} }
    'access_tokens.destroy': { paramsTuple?: []; params?: {} }
    'products.store': { paramsTuple?: []; params?: {} }
    'themes.store': { paramsTuple?: []; params?: {} }
    'flyers.store': { paramsTuple?: []; params?: {} }
    'flyers.duplicate': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'uploads.store': { paramsTuple?: []; params?: {} }
    'admin_companies.store': { paramsTuple?: []; params?: {} }
    'admin_companies.reset_password': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'database_seeder.run': { paramsTuple?: []; params?: {} }
  }
  PUT: {
    'profile.update': { paramsTuple?: []; params?: {} }
    'profile.update_password': { paramsTuple?: []; params?: {} }
    'products.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'themes.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'flyers.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin_companies.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  DELETE: {
    'products.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'themes.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'flyers.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin_companies.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}