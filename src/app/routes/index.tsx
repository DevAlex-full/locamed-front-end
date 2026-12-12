import { RouterProvider } from 'react-router-dom';
import { router } from './router';

// =============================================================================
// AppRoutes — ponto de entrada das rotas
// =============================================================================
//
// A definicao das rotas vive em `router.tsx`; este arquivo expoe apenas o
// componente React (a regra react-refresh exige que um arquivo de componente
// nao exporte valores nao-componente).
// =============================================================================

export function AppRoutes() {
  return <RouterProvider router={router} />;
}
