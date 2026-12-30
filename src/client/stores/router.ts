/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { createRouter, openPage } from '@nanostores/router'

export const router = createRouter({
  system: '/',
  settings: '/settings',
  api: '/api',
  sync: '/sync',
  status: '/status',
  adminUsers: '/us',
  adminUser: '/us/:userId',
  logs: '/log',
  dm: '/dm/:userId',
})

type Route = 'system' | 'settings' | 'api' | 'sync' | 'status' | 'adminUsers' | 'adminUser' | 'logs' | 'dm'

export const goTo = (page: Route, params: Record<string, string> = {}) => {
  openPage(router, page as 'dm', params as { userId: string })
}

// Cheap, subscription-free check of the current route. Read inside interval
// callbacks to pause heavy background work when its tab is not the one being
// viewed. NOTE: this is stronger than document.hidden — switching between
// in-app tabs keeps the browser tab visible (document.hidden === false), so
// document.hidden alone does not pause work when the user leaves this tab.
export const isRouteActive = (route: Route): boolean =>
  router.get()?.route === route
