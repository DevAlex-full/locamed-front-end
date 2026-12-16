import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PublicRoute } from './PublicRoute'
import { UserRoles } from '@/shared/types'
import { useAuth } from '@/shared/hooks/useAuth'
import { authContextForRole } from '@/test/auth'

vi.mock('@/shared/hooks/useAuth', () => ({ useAuth: vi.fn() }))

// A navegacao real dispara fetch/AbortSignal no jsdom. Capturar o destino do
// Navigate testa a decisao do guard sem transformar limitacao do ambiente em
// falso negativo do redirecionamento.
vi.mock('react-router-dom', async (importOriginal) => {
  const original = await importOriginal<typeof import('react-router-dom')>()
  return {
    ...original,
    Navigate: ({ to }: { to: string }) => <div data-testid="navigate-target">{to}</div>,
  }
})

const mockedUseAuth = vi.mocked(useAuth)

function mockRole(role: Parameters<typeof authContextForRole>[0]): void {
  mockedUseAuth.mockReturnValue(authContextForRole(role))
}

describe('PublicRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('motorista autenticado e redirecionado para entregas, nao para o dashboard', () => {
    mockRole(UserRoles.DRIVER)
    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<div>Login</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByTestId('navigate-target')).toHaveTextContent('/deliveries')
    expect(screen.queryByText('Login')).not.toBeInTheDocument()
  })

  it('parceiro autenticado e redirecionado para disponibilidade', () => {
    mockRole(UserRoles.CLINIC_PARTNER)
    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<div>Login</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByTestId('navigate-target')).toHaveTextContent('/availability')
  })
})
