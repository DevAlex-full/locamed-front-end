import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/shared/hooks/useAuth'
import { homePathFor } from '@/shared/auth/route-roles'

// =============================================================================
// PublicRoute — Guard para rotas publicas (ex: /login, /register)
// =============================================================================
//
// Comportamento:
//   loading    → exibe spinner enquanto verifica sessao inicial
//   com sessao → redireciona para /dashboard (usuario ja esta logado)
//   sem sessao → renderiza <Outlet /> (exibe a rota publica normalmente)
//
// Garante que usuario autenticado nao consiga acessar /login ou /register.
// =============================================================================

export function PublicRoute() {
  const { session, user, loading } = useAuth()

  if (loading || (session && !user)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (session) {
    return <Navigate to={homePathFor(user)} replace />
  }

  return <Outlet />
}
