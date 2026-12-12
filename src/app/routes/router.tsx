import { Suspense, lazy, type ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';

import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { DashboardPage } from '@/modules/dashboard/pages/DashboardPage';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicRoute } from './PublicRoute';
import { AppLayout } from '@/shared/components/layout/AppLayout';
import { PageLoader } from '@/shared/components/layout/PageLoader';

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

// =============================================================================
// Router
// =============================================================================
//
//   / , /login , /register  → publicas (login/register redirecionam quem ja
//                             tem sessao para /dashboard)
//   demais                  → ProtectedRoute + AppLayout (sidebar e header)
//
// Nenhuma rota operacional fica acessivel sem sessao: o guard redireciona para
// /login antes de montar o layout.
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
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/reservations', element: lazyPage(<ReservationsPage />) },
          { path: '/deliveries', element: lazyPage(<DeliveriesPage />) },
          { path: '/chairs', element: lazyPage(<ChairsPage />) },
          { path: '/chair-blocks', element: lazyPage(<ChairBlocksPage />) },
          { path: '/clients', element: lazyPage(<ClientsPage />) },
          { path: '/financial', element: lazyPage(<FinancialPage />) },
          { path: '/availability', element: lazyPage(<AvailabilityPage />) },
          { path: '/partners', element: lazyPage(<PartnerPage />) },
          { path: '/commissions', element: lazyPage(<CommissionPage />) },
          { path: '/contracts', element: lazyPage(<ContractsPage />) },
          { path: '/reports', element: lazyPage(<ReportsPage />) },
          { path: '/users', element: lazyPage(<UsersPage />) },
          { path: '/audit', element: lazyPage(<AuditPage />) },
          { path: '/settings', element: lazyPage(<SettingsPage />) },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
