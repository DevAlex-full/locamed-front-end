import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { getDashboardStats, type DashboardStats } from '../api/dashboard'

// =============================================================================
// useDashboardStats — indicadores operacionais da empresa autenticada
// =============================================================================

export const dashboardKeys = {
  all:   () => ['dashboard'] as const,
  stats: () => ['dashboard', 'stats'] as const,
}

export function useDashboardStats(): UseQueryResult<DashboardStats> {
  return useQuery({
    queryKey: dashboardKeys.stats(),
    queryFn:  getDashboardStats,
  })
}
