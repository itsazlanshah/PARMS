export const USER_ROLES = {
  ADMINISTRATOR: 'Administrator',
  COORDINATOR: 'Academic Coordinator',
  COMMITTEE_MEMBER: 'Committee Member',
}

export const ROLE_ROUTES = {
  [USER_ROLES.ADMINISTRATOR]: [
    '/dashboard',
    '/students',
    '/supervisors',
    '/reviews',
    '/feedback',
    '/outcomes',
    '/reports',
    '/users',
    '/settings',
  ],
  [USER_ROLES.COORDINATOR]: [
    '/dashboard',
    '/students',
    '/supervisors',
    '/reviews',
    '/feedback',
    '/outcomes',
    '/reports',
  ],
  [USER_ROLES.COMMITTEE_MEMBER]: ['/dashboard', '/assigned-reviews', '/feedback'],
}

export function canAccessRoute(role, path) {
  return ROLE_ROUTES[role]?.includes(path) ?? false
}

export function getDefaultRouteForRole(role) {
  return ROLE_ROUTES[role]?.[0] ?? '/login'
}
