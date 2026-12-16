import { Suspense, lazy, type ReactNode } from 'react';
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom';

import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { DashboardPage } from '@/modules/dashboard/pages/DashboardPage';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicRoute } from './PublicRoute';
import { AppLayout } from '@/shared/components/layout/AppLayout';
import { PageLoader } from '@/shared/components/layout/PageLoader';
import { rolesForPath } from '@/shared/auth/route-roles';

const ReservationsPage = lazy(() => import('@/modules/reservations/pages/ReservationsPage').then(m => ({ default: m.ReservationsPage })));
const DeliveriesPage = lazy(() => import('@/modules/deliveries/pages/DeliveriesPage').then(m => ({ default: m.DeliveriesPage })));
const ChairsPage = lazy(() => import('@/modules/chairs/pages/ChairsPage').then(m => ({ default: m.ChairsPage })));
const ClientsPage = lazy(() => import('@/modules/clients/pages/ClientsPage').then(m => ({ default: m.ClientsPage })));
const FinancialPage = lazy(() => import('@/modules/financial/pages/FinancialPage').then(m => ({ default: m.FinancialPage })));
const AvailabilityPage = lazy(() => import('@/modules/availability/pages/AvailabilityPage').then(m => ({ default: m.AvailabilityPage })));
const PartnerPage = lazy(() => import('@/modules/partners/pages/PartnerPage').then(m => ({ default: m.PartnerPage })));
const CommissionPage = lazy(() => import('@/modules/commissions/pages/CommissionPage').then(m => ({ default: m.CommissionPage })));
const ContractsPage = lazy(() => import('@/modules/contracts/pages/ContractsPage').then(m => ({ default: m.default })));
const ChairBlocksPage = lazy(() => import('@/modules/chair_blocks/pages/ChairBlocksPage').then(m => ({ default: m.ChairBlocksPage })));
const ReportsPage = lazy(() => import('@/modules/reports/pages/ReportsPage').then(m => ({ default: m.ReportsPage })));
const UsersPage = lazy(() => import('@/modules/users/pages/UsersPage').then(m => ({ default: m.UsersPage })));
const AuditPage = lazy(() => import('@/modules/audit/pages/AuditPage').then(m => ({ default: m.AuditPage })));
const SettingsPage = lazy(() => import('@/modules/company/pages/SettingsPage').then(m => ({ default: m.SettingsPage })));

function lazyPage(node: ReactNode) {
  return <Suspense fallback={<PageLoader />}>{node}</Suspense>;
}

// Cada rota operacional recebe os mesmos papeis usados pelo menu. A sessao
// continua sendo exigida pelo guard externo; este guard interno aplica o RBAC.
function roleRoute(path: string, element: ReactNode): RouteObject {
  return {
    element: <ProtectedRoute allowedRoles={rolesForPath(path)} />,
    children: [{ path, element }],
  };
}

// =============================================================================
// Router
// =============================================================================
//
// Login e cadastro redirecionam quem ja tem sessao para a home do seu papel.
// Recuperacao e redefinicao ficam fora de PublicRoute: o link do Supabase cria
// uma sessao temporaria de recuperacao que precisa ser aceita nessas telas.
// =============================================================================

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    element: <PublicRoute />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          roleRoute('/dashboard', <DashboardPage />),
          roleRoute('/reservations', lazyPage(<ReservationsPage />)),
          roleRoute('/deliveries', lazyPage(<DeliveriesPage />)),
          roleRoute('/chairs', lazyPage(<ChairsPage />)),
          roleRoute('/chair-blocks', lazyPage(<ChairBlocksPage />)),
          roleRoute('/clients', lazyPage(<ClientsPage />)),
          roleRoute('/financial', lazyPage(<FinancialPage />)),
          roleRoute('/availability', lazyPage(<AvailabilityPage />)),
          roleRoute('/partners', lazyPage(<PartnerPage />)),
          roleRoute('/commissions', lazyPage(<CommissionPage />)),
          roleRoute('/contracts', lazyPage(<ContractsPage />)),
          roleRoute('/reports', lazyPage(<ReportsPage />)),
          roleRoute('/users', lazyPage(<UsersPage />)),
          roleRoute('/audit', lazyPage(<AuditPage />)),
          roleRoute('/settings', lazyPage(<SettingsPage />)),
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
