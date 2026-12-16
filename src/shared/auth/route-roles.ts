import { UserRoles, hasRole, type UserData, type UserRole } from '@/shared/types'

// =============================================================================
// Mapa de papeis por rota — AUD-FE-02
// =============================================================================
//
// Fonte UNICA de autorizacao da UI: o router (`src/app/routes/router.tsx`) e o
// menu lateral (`nav-items.ts`) leem daqui. Cada entrada espelha o
// `authorize([...])` da rota correspondente no backend:
//
//   /dashboard     dashboard.routes.ts      ADMIN, SUPER_ADMIN, OPERATOR
//   /reservations  reservations.routes.ts   ADMIN, SUPER_ADMIN, OPERATOR
//   /chair-blocks  chair_blocks.routes.ts   ADMIN, SUPER_ADMIN, OPERATOR
//   /deliveries    deliveries.routes.ts     READ_ROLES (inclui DRIVER)
//   /chairs        chairs.routes.ts         ADMIN, SUPER_ADMIN, OPERATOR
//   /clients       clients.routes.ts        ADMIN, SUPER_ADMIN, OPERATOR
//   /financial     financial.routes.ts      ADMIN, SUPER_ADMIN, OPERATOR
//   /availability  availability.routes.ts   todos os papeis autenticados
//   /partners      partner.routes.ts        ADMIN, SUPER_ADMIN, OPERATOR
//   /commissions   commission.routes.ts     ADMIN, SUPER_ADMIN, OPERATOR
//   /contracts     contracts.routes.ts      ADMIN, SUPER_ADMIN, OPERATOR
//   /reports       reports.routes.ts        ADMIN, SUPER_ADMIN, OPERATOR
//   /users         users.routes.ts          ADMIN, SUPER_ADMIN
//   /audit         audit.routes.ts          ADMIN, SUPER_ADMIN
//   /settings      companies.routes.ts      ADMIN, SUPER_ADMIN
//
// Rotas sem entrada ficam apenas com a exigencia de sessao. A autorizacao real
// continua no backend: isto e defesa em profundidade e evita telas que so
// terminam em 403.
// =============================================================================

const MANAGEMENT: UserRole[] = [UserRoles.SUPER_ADMIN, UserRoles.ADMIN, UserRoles.OPERATOR]
const ADMINISTRATION: UserRole[] = [UserRoles.SUPER_ADMIN, UserRoles.ADMIN]
const ALL_AUTHENTICATED: UserRole[] = [
  UserRoles.SUPER_ADMIN,
  UserRoles.ADMIN,
  UserRoles.OPERATOR,
  UserRoles.DRIVER,
  UserRoles.MEDICAL_PARTNER,
  UserRoles.CLINIC_PARTNER,
]

export const ROUTE_ROLES: Readonly<Record<string, readonly UserRole[]>> = {
  '/dashboard':     MANAGEMENT,
  '/reservations':  MANAGEMENT,
  '/chair-blocks':  MANAGEMENT,
  '/deliveries':    [...MANAGEMENT, UserRoles.DRIVER],
  '/chairs':        MANAGEMENT,
  '/clients':       MANAGEMENT,
  '/financial':     MANAGEMENT,
  '/availability':  ALL_AUTHENTICATED,
  '/partners':      MANAGEMENT,
  '/commissions':   MANAGEMENT,
  '/contracts':     MANAGEMENT,
  '/reports':       MANAGEMENT,
  '/users':         ADMINISTRATION,
  '/audit':         ADMINISTRATION,
  '/settings':      ADMINISTRATION,
}

export function rolesForPath(path: string): UserRole[] | undefined {
  const roles = ROUTE_ROLES[path]
  return roles ? [...roles] : undefined
}

export function canAccessPath(user: UserData | null, path: string): boolean {
  if (!user) return false
  const roles = ROUTE_ROLES[path]
  if (!roles) return true
  return hasRole(user, [...roles])
}

// Ordem de preferencia da "home" de cada papel: quem nao pode ver o dashboard
// (motorista e parceiros) e levado a primeira area que realmente consegue usar.
const HOME_CANDIDATES = ['/dashboard', '/reservations', '/deliveries', '/availability']

export function homePathFor(user: UserData | null): string {
  if (!user) return '/login'
  for (const path of HOME_CANDIDATES) {
    if (canAccessPath(user, path)) return path
  }
  return '/availability'
}
