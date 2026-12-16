import { Link, Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/shared/hooks/useAuth'
import { hasRole, type UserRole } from '@/shared/types'
import { homePathFor } from '@/shared/auth/route-roles'

// =============================================================================
// ProtectedRoute — Guard para rotas autenticadas (AUD-FE-02)
// =============================================================================
//
// Comportamento:
//   loading              → spinner enquanto verifica sessao e perfil (/me)
//   sem sessao           → redireciona para /login (replace)
//   papel nao autorizado → estado "sem permissao" com saida para o dashboard
//   autorizado           → renderiza <Outlet />
//
// O papel vem do backend (GET /me), nao do app_metadata congelado no token —
// coerente com authenticate.ts, que resolve o papel vigente no banco.
// Isto e defesa em profundidade: a autorizacao real continua no backend.
// =============================================================================

interface ProtectedRouteProps {
  allowedRoles?: UserRole[]
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { session, user, loading } = useAuth()

  // Sessao existe mas o perfil ainda nao chegou: nao decidir autorizacao sem ele.
  if (loading || (session && !user)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Carregando...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !hasRole(user, allowedRoles)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div
          role="alert"
          className="w-full max-w-md rounded-xl border bg-card p-8 text-center shadow-sm"
        >
          <h1 className="text-lg font-semibold text-card-foreground">Acesso restrito</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Voce esta sem permissao para acessar esta pagina. Se precisar deste acesso,
            fale com o administrador da sua empresa.
          </p>
          <Link
            to={homePathFor(user)}
            className="mt-6 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Voltar para minha area
          </Link>
        </div>
      </div>
    )
  }

  return <Outlet />
}
