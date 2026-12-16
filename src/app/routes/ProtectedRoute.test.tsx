// =============================================================================
// ProtectedRoute.test.tsx — AUD-FE-02
// =============================================================================

import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { UserRoles, type UserData, type UserRole } from '@/shared/types'
import { ProtectedRoute } from './ProtectedRoute'

const mocks = vi.hoisted(() => ({ useAuth: vi.fn() }))

vi.mock('@/shared/hooks/useAuth', () => ({ useAuth: mocks.useAuth }))

function makeUser(role: UserRole): UserData {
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

function mockAuth(role: UserRole | null): void {
  mocks.useAuth.mockReturnValue({
    session: role ? { user: { id: 'user-1' } } : null,
    user: role ? makeUser(role) : null,
    company: null,
    loading: false,
    signIn: vi.fn(),
    signOut: vi.fn(),
  })
}

function renderAdminRoute(): void {
  render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route element={<ProtectedRoute allowedRoles={[UserRoles.ADMIN]} />}>
          <Route path="/admin" element={<div>Area administrativa</div>} />
        </Route>
        <Route path="/login" element={<div>Pagina de login</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute — restricao por papel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renderiza a rota para papel autorizado', () => {
    mockAuth(UserRoles.ADMIN)
    renderAdminRoute()

    expect(screen.getByText('Area administrativa')).toBeInTheDocument()
  })

  it('mostra estado sem permissao para papel nao autorizado', () => {
    mockAuth(UserRoles.OPERATOR)
    renderAdminRoute()

    expect(screen.getByText(/sem permissao/i)).toBeInTheDocument()
    expect(screen.queryByText('Area administrativa')).not.toBeInTheDocument()
  })

  it('continua redirecionando para login quando nao ha sessao', () => {
    mockAuth(null)
    renderAdminRoute()

    expect(screen.getByText('Pagina de login')).toBeInTheDocument()
    expect(screen.queryByText('Area administrativa')).not.toBeInTheDocument()
  })
})
