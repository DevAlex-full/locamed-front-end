// =============================================================================
// route-roles.test.ts — AUD-FE-02
// =============================================================================
//
// O mapa de papeis por rota precisa espelhar o `authorize(...)` do backend e
// ser a UNICA fonte usada pelo router e pelo menu lateral. Sem isso, uma rota
// protegida so no backend continua visivel/acessivel na UI.
// =============================================================================

import { describe, expect, it } from 'vitest'
import { UserRoles, type UserData } from '@/shared/types'
import { canAccessPath, homePathFor, rolesForPath } from './route-roles'

function userWithRole(role: UserData['role']): UserData {
  return {
    id: 'user-1',
    companyId: 'company-1',
    name: 'Usuario Teste',
    email: 'teste@example.com',
    role,
    phone: null,
    avatarUrl: null,
    active: true,
    createdAt: '2026-12-10T12:00:00.000Z',
    updatedAt: '2026-12-10T12:00:00.000Z',
  }
}

describe('rolesForPath', () => {
  it.each(['/financial', '/partners', '/commissions'])(
    '%s exige administrador ou operador, como no backend',
    (path) => {
      expect(rolesForPath(path)).toEqual([
        UserRoles.SUPER_ADMIN,
        UserRoles.ADMIN,
        UserRoles.OPERATOR,
      ])
    },
  )

  it.each(['/users', '/audit', '/settings'])('%s fica restrita a administradores', (path) => {
    expect(rolesForPath(path)).toEqual([UserRoles.SUPER_ADMIN, UserRoles.ADMIN])
  })

  it('permite motorista nas entregas (READ_ROLES do backend)', () => {
    expect(rolesForPath('/deliveries')).toContain(UserRoles.DRIVER)
  })

  it('mantem a disponibilidade aberta aos parceiros', () => {
    expect(rolesForPath('/availability')).toContain(UserRoles.MEDICAL_PARTNER)
    expect(rolesForPath('/availability')).toContain(UserRoles.CLINIC_PARTNER)
  })

  it('nao devolve papeis para rota desconhecida', () => {
    expect(rolesForPath('/rota-inexistente')).toBeUndefined()
  })
})

describe('canAccessPath', () => {
  it('nega financeiro para motorista', () => {
    expect(canAccessPath(userWithRole(UserRoles.DRIVER), '/financial')).toBe(false)
  })

  it('permite financeiro para operador', () => {
    expect(canAccessPath(userWithRole(UserRoles.OPERATOR), '/financial')).toBe(true)
  })

  it('nega usuarios para operador', () => {
    expect(canAccessPath(userWithRole(UserRoles.OPERATOR), '/users')).toBe(false)
  })

  it('nega qualquer rota sem usuario carregado', () => {
    expect(canAccessPath(null, '/dashboard')).toBe(false)
  })
})

describe('homePathFor', () => {
  it('leva administrador ao dashboard', () => {
    expect(homePathFor(userWithRole(UserRoles.ADMIN))).toBe('/dashboard')
  })

  it('nao leva motorista a um dashboard que o backend nega', () => {
    expect(homePathFor(userWithRole(UserRoles.DRIVER))).toBe('/deliveries')
  })

  it('leva parceiro a disponibilidade, unica area operacional permitida', () => {
    expect(homePathFor(userWithRole(UserRoles.MEDICAL_PARTNER))).toBe('/availability')
  })

  it('sem usuario, volta ao login', () => {
    expect(homePathFor(null)).toBe('/login')
  })
})
