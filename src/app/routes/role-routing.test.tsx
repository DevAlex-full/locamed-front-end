import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { router } from './router'
import { navGroups } from '@/shared/components/layout/nav-items'
import { rolesForPath } from '@/shared/auth/route-roles'
import { UserRoles } from '@/shared/types'
import { useAuth } from '@/shared/hooks/useAuth'
import { authContextForRole } from '@/test/auth'

vi.mock('@/shared/hooks/useAuth', () => ({ useAuth: vi.fn() }))

const mockedUseAuth = vi.mocked(useAuth)

function mockRole(role: Parameters<typeof authContextForRole>[0]): void {
  mockedUseAuth.mockReturnValue(authContextForRole(role))
}

describe('integracao do RBAC no router', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('bloqueia acesso direto de motorista a administracao de usuarios', async () => {
    mockRole(UserRoles.DRIVER)
    const memoryRouter = createMemoryRouter(router.routes, { initialEntries: ['/users'] })

    render(<RouterProvider router={memoryRouter} />)

    expect(await screen.findByRole('alert')).toHaveTextContent('sem permissao')
  }, 15000)
})

describe('menu e redirecionamento publico', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('menu consome exatamente os papeis do mapa de rotas', () => {
    for (const group of navGroups) {
      for (const item of group.items) {
        expect(item.allowedRoles, item.path).toEqual(rolesForPath(item.path))
      }
    }
  })
})
